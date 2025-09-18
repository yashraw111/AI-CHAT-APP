import axios from "axios";
import { CONFIG } from "../../config/flavour.js";
import { Base } from "../../service/base.js";

export default class ChatController extends Base {
  constructor() {
    super();
  }

  async createChat(req, res, next) {
    try {
      const user_id = req._id;

      // Insert new chat
      const chatId = await this.insert(
        "INSERT INTO chats (user_id) VALUES (?)",
        [user_id]
      );

      if (chatId) {
        this.s = 1;
        this.m = "Chat created successfully";
        this.r = { chat_id: chatId, user_id };
      } else {
        this.s = 0;
        this.m = "Failed to create chat";
      }

      return this.send_res(res);
    } catch (err) {
      this.err = err.message;
      return this.send_res(res);
    }
  }
 async sendMessage(req, res, next) {

    try {
      const user_id =Number(req._id);
      const { chat_id, message } = req.body;
      if (!chat_id || !message) {
        this.s = 0;
        this.m = "chat_id and message are required!";
        return this.send_res(res);
      }

      const geminiRes = await axios.post(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
        {
          contents: [
            {
              parts: [{ text: message }]
            }
          ]
        },
        {
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": process.env.LOCAT_GEMINI_API_KEY
          }
        }
      );

      const aiResponse =
        geminiRes.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Sorry, I couldn't generate a response.";

        if(!aiResponse){
    this.s = 0;
    return this.send_res(res)
        }

await this.insert(
  "INSERT INTO messages (chat_id, user_id, message, resMessage) VALUES (?,?,?,?)",
  [Number(chat_id), user_id, message, aiResponse]
);

      this.s = 1;
      this.m = "Message processed successfully";
      this.r = { user_message: message, ai_response: aiResponse };
      return this.send_res(res);

    } catch (err) {
        console.log(err)
      this.err = err.message;
      return this.send_res(res);
    }
  }
async myChat(req, res, next) {
  try {
    const user_id = req._id;

    const mychat = await this.select(
      `SELECT c.id, c.user_id, c.created_at, c.updated_at,
              (SELECT m.message FROM messages m 
               WHERE m.chat_id = c.id 
               ORDER BY m.id ASC  LIMIT 1) AS last_message
       FROM chats c
       WHERE c.user_id = ?`,
      [user_id]
    );

    this.r = mychat;
    this.s = 1;
    return this.send_res(res);
  } catch (error) {
    this.err = error.message;
    return this.send_res(res);
  }
}

async SingleChat(req,res,next){
    try {

        const user_id = req._id
        const {id} =req.params
        
        const singleChat = await this.select("SELECT * FROM messages WHERE user_id = ? AND chat_id = ?",[user_id,id])
        this.s = 1;
        this.m = ""
        this.r = singleChat;
        return this.send_res(res)
    } catch (error) {
        this.err = error.message
        return this.send_res(res)
        
    }
}

}
