import {describe,it,expect} from 'vitest'
import {validNewPassword,personalPasswordSchema} from './personal-password-policy'
describe('SEC-PASSWORD-01 personal password policy',()=>{
 it('enforces character and UTF-8 byte boundaries without truncation',()=>{
  expect(validNewPassword('a'.repeat(15))).toBe(false)
  expect(validNewPassword('a'.repeat(16))).toBe(true)
  expect(validNewPassword('a'.repeat(72))).toBe(true)
  expect(validNewPassword('a'.repeat(73))).toBe(false)
  expect(validNewPassword('密'.repeat(24))).toBe(true)
  expect(validNewPassword('密'.repeat(25))).toBe(false)
  expect(validNewPassword('🔒'.repeat(15))).toBe(false)
  expect(validNewPassword('🔒'.repeat(18))).toBe(true)
  expect(validNewPassword('🔒'.repeat(19))).toBe(false)
 })
 it('rejects blank and invalid code points; never trims a real password',()=>{
  expect(validNewPassword(' '.repeat(16))).toBe(false)
  expect(validNewPassword('a'.repeat(16)+'\0')).toBe(false)
  expect(validNewPassword('a'.repeat(16)+String.fromCharCode(0xd800))).toBe(false)
  const value=' '+ 'a'.repeat(16)+' '
  expect(personalPasswordSchema.parse({currentPassword:'old',newPassword:value}).newPassword).toBe(value)
 })
})
