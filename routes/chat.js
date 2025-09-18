import {Router} from "express"
const router = Router()
import Chat from "../controller/chat/chatcontroller.js"
router.route("/create").post((req,res,next)=>{
    const c = new Chat()
    return c.createChat(req,res,next)
})


router.route("/message").post((req,res,next)=>{
    const c = new Chat()
    return c.sendMessage(req,res,next)
})
router.route("/").get((req,res,next)=>{
    const c = new Chat()
    return c.myChat(req,res,next)
})
router.route("/:id").get((req,res,next)=>{
    const c = new Chat()
    return c.SingleChat(req,res,next)
})


export default router