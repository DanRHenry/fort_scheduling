const router = require("express").Router();
const Chat = require("../models/chat.model");
const User = require("../models/user.model")
const requireValidation = require("../middleware/validate-session");

router.get(
  "/getAllChats/:eventID/:voicePart",
  requireValidation,
  async (req, res) => {
    const { eventID, voicePart } = req.params;
    console.log("------------------------");
    console.log("eventID: ", eventID);
    console.log("voicePart: ", voicePart);
    console.log("------------------------");
    const allChats = await Chat.find({
      eventID: eventID,
      voicePart: voicePart,
    });

    console.log("allChats: ", allChats, allChats.length);

    let chatEntries = []

    for (let i = 0; i < allChats.length; i++) {
      const creatorID = allChats[i].creatorID;

      const creatorUserID = await User.findById(creatorID)

      const creatorUserName = creatorUserID.name

      chatEntries[i] = {...allChats[i]._doc}
      chatEntries[i].creatorName = creatorUserName
    }

    allChats && allChats.length > 0
      ? res.status(200).json({
          message: `Chats found!`,
          chatEntries,
        })
      : res.status(404).json({
          message: `Chats Not Found`,
        });
  },
);

router.get(
  "/getAllChats/:eventID/:voicePart/:timeStamp/:creatorID",
  requireValidation,
  async (req, res) => {
    const { eventID, voicePart, timeStamp, creatorID } = req.params;

    console.log(req.params)

    const chatRecord = await Chat.find({
      eventID: eventID,
      voicePart: voicePart,
    });

    chatRecord && chatRecord.length > 0
      ? res.status(200).json({
          message: `Message found!`,
          chatRecord,
        })
      : res.status(404).json({
          message: `No Message Found`,
        });
  },
);


router.patch("/update:id", requireValidation, async (req, res) => {
  try {
    const { eventID, voicePart } = req.params;

    const update = req.body;

    if (update.chatMessage) {
      const findChat = await Chat.findOne({
        eventID: eventID,
        voicePart: voicePart,
      });

      if (!findChat) {
        res.status(404).json({
          message: `User Not Found.`,
        });

        console.log(findChat);
      }

      const id = findChat._id;

      const updatedChat = await Chat.findOneAndUpdate({ _id: id }, update);

      updatedChat
        ? res.status(200).json({
            message: `Chat has been updated successfully.`,
            updatedChat,
          })
        : res.status(520).json({
            message: "Unable to update chat.",
          });
    }
  } catch (err) {
    serverError(res, err);
  }
});

router.post("/create", requireValidation, async (req, res) => {
  try {
    const { eventID, voicePart, timeStamp, chatMessage, creatorID, visible } = req.body;

    console.log(req.body);
    if (!eventID || !voicePart || !chatMessage) {
      res.status(400).json({
        message: `Missing information needed. Creation failed.`,
      });
    }

    const existingChat = await Chat.findOne({
      eventID: eventID,
      voicePart: voicePart,
      timeStamp: timeStamp,
      creatorID: creatorID,
    });

    if (!existingChat) {
      const chat = new Chat({
        eventID: eventID,
        voicePart: voicePart,
        timeStamp: timeStamp,
        chatMessage: chatMessage,
        creatorID: creatorID,
        visible: true
      });

      const newChat = await chat.save();

      const creatorUserID = await User.findById(creatorID)

      const creatorUserName = creatorUserID.name

      const newChatResponse = {...newChat._doc}
      newChatResponse.creatorName = creatorUserName

      res.status(200).json({
        chat: newChatResponse,
        message: "Success! Chat Created!",
      });
    } else {
      res.status(409).json({
        message: "Chat Already Exists!",
      });
    }
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

module.exports = router;
