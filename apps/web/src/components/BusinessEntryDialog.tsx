import {useRef,type ReactNode,type FormEvent} from 'react'
import {Dialog} from '@base-ui/react/dialog'

/** Business entry only; callers retain existing API, validation and tenant checks.
 * Keep failures inside the modal. Cancellation never submits, and pending writes
 * cannot be dismissed through Escape, the backdrop or the cancel button.
 */
export default function BusinessEntryDialog({triggerLabel,title,description,submitLabel,
 open,onOpenChange,busy,error,onSubmit,children}:{
 triggerLabel:string;title:string;description:string;submitLabel:string
 open:boolean;onOpenChange:(open:boolean)=>void;busy:boolean;error:string
 onSubmit:(e:FormEvent<HTMLFormElement>)=>void;children:ReactNode
}){
 const trigger=useRef<HTMLButtonElement>(null)
 return <Dialog.Root open={open} onOpenChange={next=>{if(!busy)onOpenChange(next)}}>
  <Dialog.Trigger type="button" className="primary-button business-entry-trigger" ref={trigger}>{triggerLabel}</Dialog.Trigger>
  <Dialog.Portal>
   <Dialog.Backdrop className="business-entry-backdrop"/>
   <Dialog.Popup className="business-entry-dialog" finalFocus={trigger}>
    <Dialog.Title>{title}</Dialog.Title>
    <Dialog.Description>{description}</Dialog.Description>
    <form onSubmit={e=>{if(busy){e.preventDefault();return}onSubmit(e)}} aria-busy={busy}>
     <fieldset className="business-entry-fields" disabled={busy}>{children}</fieldset>
     {error&&<p className="business-entry-error" role="alert">{error}</p>}
     <div className="business-entry-actions">
      <Dialog.Close type="button" className="refresh-button" disabled={busy}>取消</Dialog.Close>
      <button type="submit" className="primary-button" disabled={busy}>{busy?'正在保存…':submitLabel}</button>
     </div>
    </form>
   </Dialog.Popup>
  </Dialog.Portal>
 </Dialog.Root>
}
