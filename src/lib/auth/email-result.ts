// Conceal account existence, but do not claim acceptance after provider failures.
export function authEmailAccepted(error:{code?:string}|null){
 return error===null||['email_exists','user_already_exists','user_not_found'].includes(error.code||'');
}
