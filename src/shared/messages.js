import { MESSAGE_TYPES } from "./constants.js";

export function createPageDataMessage(payload) {
  return {
    type: MESSAGE_TYPES.PAGE_DATA_COLLECTED,
    payload
  };
}

export function createGetCurrentTabResultMessage(tabId) {
  return {
    type: MESSAGE_TYPES.GET_CURRENT_TAB_RESULT,
    tabId
  };
}
