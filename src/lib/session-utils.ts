/**
 * Generates a unique session name by checking against existing sessions and incrementing a counter if needed
 */
export function generateUniqueSessionName(existingSessions: Array<{ session_name: string }>) {
  const baseSessionName = "New Chat";
  let counter = 1;
  let newSessionName = baseSessionName;

  while (existingSessions.some((session) => session.session_name === newSessionName)) {
    newSessionName = `${baseSessionName} ${counter}`;
    counter++;
  }

  return newSessionName;
}
