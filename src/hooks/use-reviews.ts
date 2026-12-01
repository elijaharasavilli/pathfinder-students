import { useEffect, useState } from "react";
import { useAuth } from "@/context/auth";
import { watchReviews, type Reviews } from "@/lib/reviews";

/** Which of my practice days a mentor has reviewed (live). */
export function useMyReviews(): Reviews {
  const { user } = useAuth();
  const [r, setR] = useState<Reviews>({});
  useEffect(() => { if (!user) { setR({}); return undefined; } return watchReviews(user.uid, setR); }, [user]);
  return r;
}
