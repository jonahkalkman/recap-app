import { supabase } from "@/lib/supabase";
import { useCallback, useState } from "react";

export interface RecapReaction {
  id: string;
  recap_id: string;
  user_id: string;
  type: "emoji" | "comment";
  content: string;
  created_at: string;
}

export const QUICK_EMOJIS = ["❤️", "🔥", "😍", "😂", "👏"];

export function useRecapReactions(userId: string | undefined) {
  const [reactions, setReactions] = useState<Record<string, RecapReaction[]>>(
    {}
  );
  const [loading, setLoading] = useState(false);

  const fetchReactionsForRecaps = useCallback(
    async (recapIds: string[]) => {
      if (!userId || recapIds.length === 0) return;

      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("recap_reactions")
          .select("*")
          .in("recap_id", recapIds)
          .eq("user_id", userId)
          .order("created_at", { ascending: true });

        if (error) {
          console.error("Error fetching reactions:", error);
          return;
        }

        const grouped: Record<string, RecapReaction[]> = {};
        for (const reaction of data || []) {
          if (!grouped[reaction.recap_id]) {
            grouped[reaction.recap_id] = [];
          }
          grouped[reaction.recap_id].push(reaction);
        }

        setReactions(grouped);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    },
    [userId]
  );

  const toggleEmoji = useCallback(
    async (recapId: string, emoji: string) => {
      if (!userId) return;

      setReactions((prev) => {
        const recapReactions = prev[recapId] || [];
        const existing = recapReactions.find((r) => r.type === "emoji");

        if (existing && existing.content === emoji) {
          return {
            ...prev,
            [recapId]: recapReactions.filter((r) => r.id !== existing.id),
          };
        }

        const withoutOldEmoji = recapReactions.filter(
          (r) => r.type !== "emoji"
        );
        const optimistic: RecapReaction = {
          id: `temp-${Date.now()}`,
          recap_id: recapId,
          user_id: userId,
          type: "emoji",
          content: emoji,
          created_at: new Date().toISOString(),
        };
        return {
          ...prev,
          [recapId]: [...withoutOldEmoji, optimistic],
        };
      });

      const recapReactions = reactions[recapId] || [];
      const existing = recapReactions.find((r) => r.type === "emoji");
      const previousReactions = [...recapReactions];

      try {
        if (existing) {
          await supabase
            .from("recap_reactions")
            .delete()
            .eq("id", existing.id);
        }

        if (!existing || existing.content !== emoji) {
          const { data, error } = await supabase
            .from("recap_reactions")
            .insert({
              recap_id: recapId,
              user_id: userId,
              type: "emoji",
              content: emoji,
            })
            .select()
            .single();

          if (error) {
            console.error("Error adding reaction:", error);
            setReactions((prev) => ({
              ...prev,
              [recapId]: previousReactions,
            }));
            return;
          }

          setReactions((prev) => ({
            ...prev,
            [recapId]: (prev[recapId] || []).map((r) =>
              r.id.startsWith("temp-") && r.type === "emoji" ? data : r
            ),
          }));
        }
      } catch {
        setReactions((prev) => ({
          ...prev,
          [recapId]: previousReactions,
        }));
      }
    },
    [userId, reactions]
  );

  const sendComment = useCallback(
    async (recapId: string, comment: string) => {
      if (!userId || !comment.trim()) return;

      const optimistic: RecapReaction = {
        id: `temp-${Date.now()}`,
        recap_id: recapId,
        user_id: userId,
        type: "comment",
        content: comment.trim(),
        created_at: new Date().toISOString(),
      };

      setReactions((prev) => ({
        ...prev,
        [recapId]: [...(prev[recapId] || []), optimistic],
      }));

      try {
        const { data, error } = await supabase
          .from("recap_reactions")
          .insert({
            recap_id: recapId,
            user_id: userId,
            type: "comment",
            content: comment.trim(),
          })
          .select()
          .single();

        if (error) {
          console.error("Error sending comment:", error);
          setReactions((prev) => ({
            ...prev,
            [recapId]: (prev[recapId] || []).filter(
              (r) => r.id !== optimistic.id
            ),
          }));
          return;
        }

        setReactions((prev) => ({
          ...prev,
          [recapId]: (prev[recapId] || []).map((r) =>
            r.id === optimistic.id ? data : r
          ),
        }));
      } catch {
        setReactions((prev) => ({
          ...prev,
          [recapId]: (prev[recapId] || []).filter(
            (r) => r.id !== optimistic.id
          ),
        }));
      }
    },
    [userId]
  );

  const deleteReaction = useCallback(
    async (recapId: string, reactionId: string) => {
      let removed: RecapReaction | undefined;

      setReactions((prev) => {
        removed = (prev[recapId] || []).find((r) => r.id === reactionId);
        return {
          ...prev,
          [recapId]: (prev[recapId] || []).filter((r) => r.id !== reactionId),
        };
      });

      const { error } = await supabase
        .from("recap_reactions")
        .delete()
        .eq("id", reactionId);

      if (error) {
        console.error("Error deleting reaction:", error);
        if (removed) {
          setReactions((prev) => ({
            ...prev,
            [recapId]: [...(prev[recapId] || []), removed!],
          }));
        }
      }
    },
    []
  );

  const getEmojiForRecap = useCallback(
    (recapId: string): string | null => {
      const emoji = (reactions[recapId] || []).find(
        (r) => r.type === "emoji"
      );
      return emoji?.content ?? null;
    },
    [reactions]
  );

  const getCommentsForRecap = useCallback(
    (recapId: string): RecapReaction[] => {
      return (reactions[recapId] || []).filter((r) => r.type === "comment");
    },
    [reactions]
  );

  return {
    reactions,
    loading,
    fetchReactionsForRecaps,
    toggleEmoji,
    sendComment,
    deleteReaction,
    getEmojiForRecap,
    getCommentsForRecap,
  };
}
