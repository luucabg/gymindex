const prefix = 'gymindex:attendance-draft:';
const eventName = 'gymindex:attendance-draft-changed';

export type AttendanceDraft = {revision:number; changes:Record<string,boolean>};

export function attendanceDraftKey(user:string, organization:string, session:string) {
  return `${prefix}${user}:${organization}:${session}`;
}

export function readAttendanceDraft(key:string) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}

export function parseAttendanceDraft(value:string|null):AttendanceDraft|null {
  if (!value) return null;
  try {
    const draft = JSON.parse(value) as AttendanceDraft|null;
    return draft && Number.isInteger(draft.revision) && draft.revision>=0 && draft.changes &&
      typeof draft.changes==='object' && !Array.isArray(draft.changes) ? draft : null;
  } catch { return null; }
}

export function writeAttendanceDraft(key:string, draft:AttendanceDraft|null) {
  try {
    if (draft) sessionStorage.setItem(key,JSON.stringify(draft));
    else sessionStorage.removeItem(key);
  } catch { return false; }
  window.dispatchEvent(new Event(eventName));
  return true;
}

export function subscribeToAttendanceDraft(callback:()=>void) {
  window.addEventListener(eventName,callback);
  return ()=>window.removeEventListener(eventName,callback);
}

export function clearAttendanceDrafts() {
  try {
    for (let index=sessionStorage.length-1; index>=0; index--) {
      const key=sessionStorage.key(index);
      if (key?.startsWith(prefix)) sessionStorage.removeItem(key);
    }
  } catch { return; }
  window.dispatchEvent(new Event(eventName));
}
