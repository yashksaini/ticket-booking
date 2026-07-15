export type EventPayload = {
  title: string;
  description: string;
  location: string;
  date: Date;
};

export type Event = {
  _id: string;
  title: string;
  description: string;
  location: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type EventResponse = {
  events: Event[];
};
