function formatClock(centiseconds) {
  const totalSeconds = Math.floor(centiseconds / 100);
  const hundredths = centiseconds % 100;
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);
  const hundredthsText = String(hundredths).padStart(2, "0");

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${hundredthsText}`;
  }
  if (totalMinutes > 0) {
    return `${totalMinutes}:${String(seconds).padStart(2, "0")}.${hundredthsText}`;
  }
  return `${seconds}.${hundredthsText}`;
}

function formatMultiBlind(value) {
  const isOldStyle = String(value).padStart(10, "0").startsWith("1");
  let solved;
  let attempted;
  let seconds;

  if (isOldStyle) {
    seconds = value % 100000;
    attempted = Math.floor(value / 100000) % 100;
    solved = 99 - (Math.floor(value / 10000000) % 100);
  } else {
    const missed = value % 100;
    const points = 99 - (Math.floor(value / 10000000) % 100);
    seconds = Math.floor(value / 100) % 100000;
    solved = points + missed;
    attempted = solved + missed;
  }

  const time =
    seconds === 99999
      ? "?:??:??"
      : formatClock(seconds * 100).replace(/\.00$/, "");
  return `${solved}/${attempted} ${time}`;
}

function formatResult(value, eventId, recordType) {
  if (!Number.isInteger(value)) {
    throw new Error(`Résultat WCA invalide : ${value}`);
  }
  if (value === -1) return "DNF";
  if (value === -2) return "DNS";
  if (value === 0) return "—";
  if (value < 0) throw new Error(`Résultat WCA invalide : ${value}`);

  if (eventId === "333mbf" || eventId === "333mbo") {
    return formatMultiBlind(value);
  }
  if (eventId === "333fm") {
    const moves =
      recordType === "average" ? (value / 100).toFixed(2) : String(value);
    return `${moves} coups`;
  }
  return formatClock(value);
}

module.exports = { formatResult };
