// Votes for the /polls page, kept in the Supabase table `poll_votes`
// (see supabase-polls-schema.sql). Reading is a plain select; writing goes
// through the `cast_poll_vote` function, which stores a hash of this
// browser's random id so the same browser can change its vote later.
import { supabase } from "@/lib/supabase";

export interface PollVote {
  voter_key: string;
  voter_name: string | null;
  ranking: string[];
  updated_at: string;
}

export class PollsNotSetUp extends Error {}

const VOTER_KEY = "poll_voter_id";

const voterId = () => {
  let id = localStorage.getItem(VOTER_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VOTER_KEY, id);
  }
  return id;
};

// what the table stores for this browser, so the page can find its own vote
export const myVoterKey = async () => {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(voterId()));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

const isMissing = (error: { code?: string; message?: string }) =>
  ["42P01", "42883", "PGRST202", "PGRST205"].includes(error.code ?? "") ||
  /does not exist|Could not find the (table|function)/i.test(error.message ?? "");

const fail = (error: { code?: string; message?: string }): never => {
  if (isMissing(error)) throw new PollsNotSetUp();
  throw new Error(error.message || "could not reach the polls");
};

export const loadVotes = async (pollId: string): Promise<PollVote[]> => {
  const { data, error } = await supabase
    .from("poll_votes")
    .select("voter_key,voter_name,ranking,updated_at")
    .eq("poll_id", pollId)
    .order("updated_at", { ascending: false });
  if (error) fail(error);
  return (data ?? []).filter((v) => Array.isArray(v.ranking)) as PollVote[];
};

export const castVote = async (pollId: string, name: string, ranking: string[]) => {
  const { error } = await supabase.rpc("cast_poll_vote", {
    p_poll: pollId,
    p_voter: voterId(),
    p_name: name,
    p_ranking: ranking,
  });
  if (error) fail(error);
};
