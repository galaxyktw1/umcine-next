import { umcClient } from "../umc-client";
import type { AvailabilityResponse } from "./models";

function checkNickname(nickname: string) {
  return umcClient
    .get(`members/nickname/${encodeURIComponent(nickname)}`)
    .json<AvailabilityResponse>();
}

export { checkNickname };
