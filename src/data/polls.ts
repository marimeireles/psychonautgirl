// The polls on /polls. Votes live in Supabase (supabase-polls-schema.sql);
// the questions and their starting options live here. To add a poll, add an
// entry: its `id` becomes the link, /polls/<id>.
export interface Poll {
  id: string;
  title: string;
  options: string[];
}

export const polls: Poll[] = [
  {
    id: "cute-accents",
    title: "order by cuteness of english accent",
    options: ["Flemish", "Romanian", "Brazilian", "French", "German"],
  },
];
