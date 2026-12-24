export async function updateChat(serverURL, chatInformation, message){
    try{
        console.log("updating Chat (finish this...): ")
        console.log(serverURL)
        console.log(chatInformation)
        console.log(message)

        const URL = `${serverURL}/chat/update`

        return (false)

    } catch(err){
        console.error(err)
    }
}