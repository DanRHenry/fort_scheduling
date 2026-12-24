export async function fetchMessages(serverURL, eventID, voicePart) {
  try {
    const URL = `${serverURL}/chat/getAllChats/${eventID}/${voicePart}`

    console.log("url: ",URL)

    const res = await fetch(URL, {
      headers: {
        "content-type": "application/JSON",
        "authorization": sessionStorage.token
      },
      method: "get",
      mode: "cors"
    })

    const data = await res.json()
    return data
  } catch (err) {
    console.error(err);
  }
}
