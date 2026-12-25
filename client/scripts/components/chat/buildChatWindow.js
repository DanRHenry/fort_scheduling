import { createNewChat } from "./fetches/createNewChat.js";
import { fetchMessages } from "./fetches/fetchMessages.js";
import { searchForMessage } from "./fetches/searchForMessage.js";
import { updateChat } from "./fetches/updateChat.js";

export async function buildChatWindow(parent, serverURL, eventID, userID) {
  const chatboxWindow = document.createElement("div");
  chatboxWindow.id = "chatboxWindow";

  document.getElementById("chatboxWindow")?.remove();

  parent.append(chatboxWindow);

  const chatMessagesSection = document.createElement("div");
  chatMessagesSection.id = "chatMessagesSection";

  const chatInputForm = document.createElement("form");
  chatInputForm.id = "chatInputForm";
  chatInputForm.addEventListener("submit", submitChatMessage);

  const chatInputField = document.createElement("input");
  chatInputField.id = "chatInputField";
  chatInputField.type = "text";
  chatInputField.placeholder = "message";

  chatInputForm.append(chatInputField);

  async function submitChatMessage(e) {
    e.preventDefault();
    try {
      const chatSelectionLine = document.getElementById("chatSelectionLine");

      let voicePart;
      for (let i = 0; i < chatSelectionLine.children.length; i++) {
        if (chatSelectionLine.children[i].checked) {
          voicePart =
            chatSelectionLine.children[i].labels[0].innerText.toLowerCase();
        }

        console.log(voicePart);
      }
      const date = new Date();

      const chatRecord = await searchForMessage(
        serverURL,
        eventID,
        voicePart,
        date,
        userID,
      );

      console.log(chatRecord);

      console.log("submitted message");
      console.log(chatInputField.value);

      let responseData;
      if (chatRecord.message === "Message found!") {
        console.log("existing chat: ", chatRecord);
        responseData = await updateChat(serverURL, chatRecord, chatInputField);
      } else {
        const chatBody = {
          eventID: eventID,
          voicePart: voicePart,
          timeStamp: date,
          chatMessage: chatInputField.value,
          creatorID: userID,
          visible: true,
        };
        console.log("creating...");
        responseData = await createNewChat(serverURL, JSON.stringify(chatBody));
        addChatMessageToChatWindow(responseData.chat);
      }

      console.log(responseData);

      chatInputField.value = "";
    } catch (e) {
      console.error(e);
    }
  }

  function addChatMessageToChatWindow(chatItem) {
    const date = new Date(chatItem.timeStamp);

    const chatLine = document.createElement("div");
    chatLine.className = "chatLines";

    const messageTime = document.createElement("span");
    messageTime.innerText = `${date.toLocaleString("en-US")}:  `;

    const displayName = document.createElement("span");
    displayName.innerText = `\n${chatItem.creatorName}:`;
    displayName.style.color = "red";

    const chatText = document.createElement("span");
    chatText.innerText = `\n${chatItem.chatMessage}`;
    chatText.style.color = "green";
    document.getElementById("chatMessagesSection")?.append(chatLine);

    chatLine.append(messageTime, displayName, chatText);

    chatMessagesSection.scrollTop = chatMessagesSection.scrollHeight;
  }

  const voiceParts = ["Soprano", "Alto", "Tenor", "Bass"];

  const chatSelectionLine = document.createElement("div");
  chatSelectionLine.id = "chatSelectionLine";

  for (let i = 0; i < voiceParts.length; i++) {
    const chatSelectionButton = document.createElement("input");
    chatSelectionButton.id = `${voiceParts[i]}_chat_selector`;
    chatSelectionButton.type = "radio";

    const chatSelectionButtonLabel = document.createElement("label");
    chatSelectionButtonLabel.innerText = voiceParts[i];
    chatSelectionButtonLabel.setAttribute(
      "for",
      `${voiceParts[i]}_chat_selector`,
    );
    chatSelectionButtonLabel.style.cursor = "pointer"

    chatSelectionButtonLabel.addEventListener("click", getChatMessages);
    chatSelectionButton.addEventListener("change", getChatMessages);

    chatSelectionLine.append(chatSelectionButtonLabel, chatSelectionButton);
  }

  chatboxWindow.append(chatSelectionLine, chatMessagesSection, chatInputForm);

  let messageRetrievalLoop;

  async function getChatMessages(e) {
    for (let i = 0; i < chatSelectionLine.children.length; i++) {
      chatSelectionLine.children[i].checked = false;
    }
    e.target.checked = true;
    console.log(e.target.labels[0].innerText)
    let selectionLineChildren = document.getElementById("chatSelectionLine").children
    for (let item of selectionLineChildren) {
      item.style.color = ""
      item.style.fontWeight = ""
      item.style.textDecoration = ""
    }
    e.target.labels[0].style.color = "blue"
    e.target.labels[0].style.fontWeight = "bold"
    e.target.labels[0].style.textDecoration = "underline"

    startChatMessagesRefresh(false, e);
    startChatMessagesRefresh(true, e);
  }

  let storedchat;

  function startChatMessagesRefresh(flag, e) {
    const selectedVoicePart = e.target.labels[0].innerText.toLowerCase();
    fetchAndPopulateChatWindow(selectedVoicePart)
    if (flag) {
      messageRetrievalLoop = setInterval(async () => {
        fetchAndPopulateChatWindow(selectedVoicePart)
      }, 2000);
    } else {
      fetchAndPopulateChatWindow(selectedVoicePart)
      clearInterval(messageRetrievalLoop);
    }
    return;
  }

  async function fetchAndPopulateChatWindow(selectedVoicePart) {
    const chat = await fetchMessages(serverURL, eventID, selectedVoicePart);
    if (
      chat.message === "Chats found!" &&
      JSON.stringify(storedchat) !== JSON.stringify(chat)
    ) {
      storedchat = chat;
      document.querySelectorAll(".chatLines").forEach((line) => line.remove());

      for (let i = 0; i < chat.chatEntries.length; i++) {
        const chatItem = chat.chatEntries[i];

        if (chatItem.visible) {
          addChatMessageToChatWindow(chatItem);
        }
      }
    }
  }
}
