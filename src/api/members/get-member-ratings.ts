import { umcClient } from "../umc-client";
import type { MemberRating } from "./models";

function getMemberRatings(memberId: number) {
  return umcClient
    .get(`members/${memberId}/ratings`)
    .json<MemberRating[]>();
}

export { getMemberRatings };
