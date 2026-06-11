export const genesysStatusDataList = {
  available: "available",
  busy: "busy",
  offline: "offline",
  away: "away",
  break: "break",
  meal: "meal",
  meeting: "meeting",
  training: "training",
  idle: "idle",
  interacting: "interacting",
  communicating: "communicating",
  notResponding: "notResponding",
  afterCallWork: "afterCallWork",
  outOfOffice: "outOfOffice",
  hold: "hold",
};

export const GENESYS_STATUS_ARRAY = Object.entries(genesysStatusDataList).map(
  ([key, value]) => ({ key, value })
);
