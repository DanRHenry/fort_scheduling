export async function createNewChat(serverURL, chatInformation) {
/* 
createNewChat(
          serverURL,
          JSON.stringify({
            eventID: eventID,
            voicePart: "bass",
            timeStamp: date,
            chatMessage: chatInputField.value,
            creator: "userID here",
            visible: true,
          }),
*/

  try {
    console.log(serverURL);
    console.log(chatInformation);

    const URL = `${serverURL}/chat/create`;

    const res = await fetch(URL, {
      method: "POST",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
        authorization: sessionStorage.token,
      },
      body: chatInformation,
    });

    const data = await res.json();

    console.log("created chat data: ", data);
    return data;
  } catch (err) {
    console.error(err);
  }
}
