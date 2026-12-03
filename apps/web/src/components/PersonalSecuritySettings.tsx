import {useRef,useState,type FormEvent} from 'react'
import {Dialog} from '@base-ui/react/dialog'
import {changePersonalPassword} from '../generated/personal-security'
import {personalPasswordSchema} from '../lib/personal-password-policy'

/** Global personal settings, independent of tenant/Owner-only business modules.
 * Use the generated secure transport directly: never retain passwords in
 * TanStack mutation variables, query keys, localStorage, or diagnostic output.
 */
export default function PersonalSecuritySettings({onChanged}:{onChanged:()=>Promise<void>}){
 const [open,setOpen]=useState(false),[pending,setPending]=useState(false),[error,setError]=useState('')
 const busy=useRef(false)
 const trigger=useRef<HTMLButtonElement>(null)
 const current=useRef<HTMLInputElement>(null),next=useRef<HTMLInputElement>(null),confirm=useRef<HTMLInputElement>(null)
 const wipe=()=>{for(const ref of [current,next,confirm])if(ref.current)ref.current.value=''}
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault()
  if(busy.current)return
  setError('')
  const parsed=personalPasswordSchema.safeParse({
   currentPassword:current.current?.value??'',newPassword:next.current?.value??''
  })
  if(!parsed.success){wipe();setError('请填写当前密码。新密码至少16个字符、最多72个 UTF-8 字节。');return}
  if(parsed.data.newPassword!==confirm.current?.value){wipe();setError('两次新密码不一致，请重新输入。');return}
  if(parsed.data.newPassword===parsed.data.currentPassword){wipe();setError('新密码必须不同于当前密码。');return}
  busy.current=true;setPending(true);wipe()
  try{
   const result=await changePersonalPassword(parsed.data)
   if(result.status!==204)throw new Error('Unexpected password response')
   setOpen(false)
   await onChanged()
  }catch{
   // No raw server message, request contents, or password in errors.
   setError('未能确认密码修改结果。请检查当前密码和网络；若会话已失效，请重新登录后确认。')
  }finally{busy.current=false;setPending(false)}
 }
 return <Dialog.Root open={open} onOpenChange={value=>{
  if(busy.current)return
  wipe();setError('');setOpen(value)
 }}>
  <Dialog.Trigger ref={trigger} className="logout-control personal-security-trigger">安全设置</Dialog.Trigger>
  <Dialog.Portal>
   <Dialog.Backdrop className="personal-security-backdrop"/>
   <Dialog.Popup className="personal-security-dialog"
    initialFocus={interaction=>interaction==='touch'?true:current.current} finalFocus={trigger}>
    <Dialog.Title>个人安全设置</Dialog.Title>
    <Dialog.Description>修改当前账号密码后，所有设备及当前会话都需要重新登录。</Dialog.Description>
    <form onSubmit={submit} className="personal-security-form" autoComplete="off">
     <label htmlFor="personal-current-password">当前密码</label>
     <input id="personal-current-password" ref={current} type="password" autoComplete="current-password" required disabled={pending}/>
     <label htmlFor="personal-new-password">新密码</label>
     <input id="personal-new-password" ref={next} type="password" autoComplete="new-password" required disabled={pending} aria-describedby="personal-password-hint"/>
     <p id="personal-password-hint">至少 16 个字符，最多 72 个 UTF-8 字节（中文及表情占多个字节）。</p>
     <label htmlFor="personal-confirm-password">再次输入新密码</label>
     <input id="personal-confirm-password" ref={confirm} type="password" autoComplete="new-password" required disabled={pending}/>
     {error&&<p className="auth-error" role="alert">{error}</p>}
     <div className="personal-security-actions">
      <Dialog.Close className="logout-control" disabled={pending}>取消</Dialog.Close>
      <button type="submit" className="auth-submit" disabled={pending}>{pending?'正在修改…':'修改密码并重新登录'}</button>
     </div>
    </form>
   </Dialog.Popup>
  </Dialog.Portal>
 </Dialog.Root>
}
