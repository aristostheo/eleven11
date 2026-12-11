// Browser-only drafts: session memory, no native filesystem or network.
export type WishVisibility = "private" | "shared";
export type DraftPhoto = { uri: string; w?: number; h?: number };
export type WishDraft = { caption:string; visibility:WishVisibility; photo:DraftPhoto|null; updatedAt:number };
const drafts = new Map<string,WishDraft>();
const discarded = new Map<string,number>();
export async function loadDraft(uid:string) { return drafts.get(uid) ?? null; }
export async function saveDraft(uid:string,draft:WishDraft) { if(draft.updatedAt>(discarded.get(uid)??0)) drafts.set(uid,draft); }
export async function clearDraft(uid:string,_photo:DraftPhoto|null) { discarded.set(uid,Date.now()); drafts.delete(uid); }
export async function copyDraftPhoto(_uid:string,uri:string) { if(!uri.startsWith("data:image/")&&!uri.startsWith("blob:")) throw new Error("Local images only"); return uri; }
export async function removeDraftPhoto(_uri:string) {}
