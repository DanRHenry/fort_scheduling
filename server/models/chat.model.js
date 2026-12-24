const mongoose = require("mongoose");

const ChatSchema = new mongoose.Schema({
    eventID: {
        type: String,
        required: true
    },
    voicePart: {
        type: String,
        required: true
    },
    timeStamp: {
        type: Date,
        required: true
    },
    chatMessage: {
        type: Object,
        required: true
    },
    creatorID: {
        type: String,
        required: true
    },
    visible: {
        type: Boolean,
        required: true,
        default: true
    }
});

module.exports = mongoose.model("Chat", ChatSchema);
