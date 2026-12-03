import {z} from 'zod'

export function validNewPassword(value:string):boolean{
 if(!value.trim()||value.includes('\0')||[...value].length<16)return false
 // TextEncoder would replace lone surrogates, so explicitly reject them.
 if([...value].some(ch=>ch.length===1&&ch.charCodeAt(0)>=0xd800&&ch.charCodeAt(0)<=0xdfff))return false
 return new TextEncoder().encode(value).length<=72
}

export const personalPasswordSchema=z.object({
 currentPassword:z.string().min(1).max(128),
 newPassword:z.string().refine(validNewPassword)
})
