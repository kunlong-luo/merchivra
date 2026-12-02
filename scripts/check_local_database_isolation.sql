-- Operator-only diagnostic for the two existing Merchivra databases.
-- PostgreSQL 18 / psql. No data-table reads, passwords, DDL or grants.
-- Run via authorized maintenance connection to postgres; never as a migration.
\set ON_ERROR_STOP on
BEGIN TRANSACTION READ ONLY;
WITH expected(name) AS (
    VALUES ('merchivra'::name), ('merchivra_us_r1'::name)
), pairs AS (
    SELECT e.name, r.oid AS role_oid, d.oid AS db_oid, d.datdba,
           r.rolcanlogin, r.rolsuper, r.rolcreatedb, r.rolcreaterole,
           r.rolreplication, r.rolbypassrls, d.datallowconn, d.datacl
    FROM expected e
    LEFT JOIN pg_catalog.pg_roles r ON r.rolname = e.name
    LEFT JOIN pg_catalog.pg_database d ON d.datname = e.name
), checks AS (
    SELECT current_database() = 'postgres' AND
           current_setting('server_version_num')::integer BETWEEN 180000 AND 189999 AS correct_scope,
           bool_and(role_oid IS NOT NULL AND db_oid IS NOT NULL) AS objects_present,
           bool_and(coalesce(role_oid = datdba AND datallowconn, false)) AS own_database,
           bool_and(coalesce(rolcanlogin AND NOT rolsuper AND NOT rolcreatedb
                AND NOT rolcreaterole AND NOT rolreplication AND NOT rolbypassrls, false)) AS least_privilege,
           bool_and(role_oid IS NOT NULL AND NOT EXISTS (
               SELECT 1 FROM pg_catalog.pg_auth_members m WHERE m.member = pairs.role_oid
           )) AS no_role_memberships,
           bool_and(coalesce(has_database_privilege(role_oid, db_oid, 'CONNECT'), false)) AS own_connect,
           bool_and(db_oid IS NOT NULL AND NOT EXISTS (
               SELECT 1 FROM pg_catalog.aclexplode(coalesce(datacl, pg_catalog.acldefault('d', datdba))) a
               WHERE a.grantee = 0 AND a.privilege_type = 'CONNECT'
           )) AS no_public_connect
    FROM pairs
), peer AS (
    SELECT bool_and(coalesce(NOT has_database_privilege(a.role_oid, b.db_oid, 'CONNECT'), false)) AS no_peer_connect
    FROM pairs a CROSS JOIN pairs b WHERE a.name <> b.name
), other AS (
    -- Informational only: don't print other project names or change their ACLs.
    SELECT count(*) AS other_connect_pairs
    FROM pairs p JOIN pg_catalog.pg_database d
      ON d.datallowconn AND NOT d.datistemplate
      AND d.datname NOT IN ('merchivra', 'merchivra_us_r1')
    WHERE coalesce(has_database_privilege(p.role_oid, d.oid, 'CONNECT'), false)
)
SELECT c.*, p.no_peer_connect, o.other_connect_pairs,
       (c.correct_scope AND c.objects_present AND c.own_database AND c.least_privilege
        AND c.no_role_memberships AND c.own_connect AND c.no_public_connect
        AND p.no_peer_connect) AS pair_isolation_ok
FROM checks c CROSS JOIN peer p CROSS JOIN other o
\gset
ROLLBACK;
\echo correct_scope=:correct_scope
\echo objects_present=:objects_present
\echo own_database=:own_database
\echo least_privilege=:least_privilege
\echo no_role_memberships=:no_role_memberships
\echo own_connect=:own_connect
\echo no_public_connect=:no_public_connect
\echo no_peer_connect=:no_peer_connect
\echo other_connect_pairs=:other_connect_pairs
\if :pair_isolation_ok
  \echo MERCHIVRA_PAIR_ISOLATION=PASS
\else
  \echo MERCHIVRA_PAIR_ISOLATION=FAIL
\endif
-- PASS only covers the pair's catalog privileges at this instant.
-- It does not prove TCP password authentication, pg_hba.conf, schema ACLs,
-- other databases' effective object access, or application safety.
