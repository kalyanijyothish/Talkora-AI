export type CallStatus = "follow_up" | "no_response" | "active";

export interface CallNote {
  id: string;
  contactId: string;
  status: CallStatus;
  remark: string | null;
  source: "typed" | "voice";
  createdAt: string;
}

export interface CallNoteWithContact extends CallNote {
  contact: {
    id: string;
    name: string;
    phoneNumber: string;
  };
}

export interface Contact {
  id: string;
  name: string;
  phoneNumber: string;
  email: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  callNotes?: CallNote[];
}

export interface ContactFormValues {
  name: string;
  phoneNumber: string;
  email: string;
  notes: string;
}
