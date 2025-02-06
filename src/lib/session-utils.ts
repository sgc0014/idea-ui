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

/**
 * Generates a session name from a user message and ensures it's unique
 * @param message The user's message to base the session name on
 * @param existingSessions Array of existing sessions to check against
 * @param maxLength Maximum length of the session name before truncation
 */
export function generateSessionNameFromMessage(message: string, maxLength: number = 50) {
  // Clean and truncate the message
  let sessionName = message.trim();

  // If message is longer than maxLength, truncate and add ellipsis
  if (sessionName.length > maxLength) {
    sessionName = sessionName.substring(0, maxLength - 3) + "...";
  }

  return sessionName;
}
