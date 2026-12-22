import { delay, uid } from "./db";

export interface ContactInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export async function submitContact(input: ContactInput): Promise<{ ticketId: string }> {
  void input;
  return delay({ ticketId: uid("GX-").toUpperCase() });
}
