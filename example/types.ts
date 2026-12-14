import type { RefObject } from "react";
import type { Handlers, Widget } from "widgeton";

/** Public breed information returned with a cat image profile. */
export type Breed = {
  name: string;
  description?: string;
  origin?: string;
  life_span?: string;
  temperament?: string;
};
/** Photo data shared by the feed and its profile drawer. */
export type Cat = {
  id: string;
  url: string;
  width: number;
  height: number;
  breeds?: Breed[];
};
export enum Id {
  Profile,
  EnquirySent,
}
export enum Type {
  Intro,
  Cat,
  Status,
  Photo,
  Details,
  Close,
  DrawerHeader,
  Enquiry,
  Confirmation,
}
export type CatWidget = Widget<Type.Cat, { cat: Cat }>;
export type Widgets =
  | Widget<Type.Intro, { loading: boolean }>
  | CatWidget
  | Widget<Type.Status, { loading: boolean; error: string }>
  | Widget<Type.Photo, { cat: Cat }>
  | Widget<Type.Details, { cat: Cat }>
  | Widget<Type.Close, Record<string, never>>
  | Widget<Type.DrawerHeader, { title: string; label: string }>
  | Widget<Type.Enquiry, Record<string, never>>
  | Widget<Type.Confirmation, { catName: string }>;
export type CatProfileProps = {
  cat: Cat | null;
  handler: RefObject<Handlers<Widgets> | null>;
};
