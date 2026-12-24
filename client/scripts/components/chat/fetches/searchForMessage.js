export async function searchForMessage(serverURL, eventID, voicePart, timeStamp, creatorID){
    try{
        console.log("searching for an existing message... ",serverURL, eventID, voicePart, timeStamp, creatorID)
    const URL = `${serverURL}/chat/searchForMessage/${eventID}/${voicePart}/${timeStamp}/${creatorID}`

    const res = await fetch(URL)

    const message = await res

    return message

    }catch(err){
        console.error(err)
    }
}