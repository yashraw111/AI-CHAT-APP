import "../../routes/auth.js";
import { Base } from "../../service/base.js";
import { Socket } from "socket.io";

export default class AuthController extends Base {
  constructor() {
    super();
  }
 async signup(req, res, next) {
  try {
    if (this.varify_req(req, ["username", "email", "password"])) {
      return this.send_res(res);
    }

    const { username, email, password } = req.body;

    // 1. Check if a user with this email already exists
    const check = await this.selectOne(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );
    if (check) {
      this.s = 0;
      this.m = "This email address is already registered.";
      return this.send_res(res);
    }

    // 2. Hash the password and insert the new user
    const hash_password = this.generate_password(password);
    const userId = await this.insert(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [username, email, hash_password]
    );
    if (userId) {
      // 3. Generate and store API key and token
      const apikey = this.generate_apikey(userId);
      const token = this.generate_token(userId);
      await this.insert(
        "INSERT INTO user_auth (user_id, apikey, token) VALUES (?, ?, ?)",
        [userId, apikey, token]
      );

      // 4. Get the complete user details to send back
      const get_details = await this.selectOne(
        "SELECT id, username, email, created_at FROM users WHERE id = ?",
        [userId]
      );
      get_details.user_auth = await this.selectOne(
        "SELECT apikey, token FROM user_auth WHERE user_id = ?",
        [userId]
      );
      
      this.s = 1;
      this.m = "Signup successful!";
      this.r = get_details;
      return this.send_res(res);
    } else {
      return this.send_res(res);
    }
  } catch (err) {
    this.err = err.message;
    return this.send_res(res);
  }
}

 async login(req, res, next) {
  try {
    if (this.varify_req(req, ["email", "password"])) {
      return this.send_res(res);
    }
    const { email, password } = req.body;

    // 1. Find the user by email
    const user = await this.selectOne(`SELECT * FROM users WHERE email = ?`, [
      email,
    ]);

    if (user) {
      // 2. Check if the password is correct
      const isPasswordCorrect = this.check_password(user.password, password);
      if (isPasswordCorrect) {
        // 3. Get user details and auth info to send back
        const get_details = await this.selectOne(
          "SELECT id, username, email, created_at FROM users WHERE id = ?",
          [user.id]
        );
        get_details.user_auth = await this.selectOne(
          "SELECT apikey, token FROM user_auth WHERE user_id = ?",
          [user.id]
        );

        this.s = 1;
        this.m = "Login successful!";  
        this.r = get_details;
        return this.send_res(res);
      } else {
        this.s = 0;
        this.m = "Incorrect password.";
        return this.send_res(res);
      }
    } else {
      this.s = 0;
      this.m = "Email is not registered.";
      return this.send_res(res);
    }
  } catch (error) {
    this.err = error.message;
    return this.send_res(res);
  }
}
}
