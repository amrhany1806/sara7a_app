import { Token } from "../DB/models/token.model.js";
import { User } from "../DB/models/user.model.js";
import { verfiyToken } from "../utils/token/token.js";

export const isAuthencated = async (req, res, next) => {

  const token = req.headers.authorization;

  if (!token) {
    throw new Error("token is required", { cause: 401 });

  }
  const payload = verfiyToken(token);


  const blockedToken = await Token.findOne({ token, type: "access" });

  if (blockedToken) {
    throw new Error("invalid Token", { cause: 401 });

  }


  const userExist = await User.findById(payload.id)


  if (!userExist) {
    throw new Error("user not found", { cause: 404 });

  }

  if (userExist.credentialsUpdatedAt > new Date(payload.iat * 1000)) {

    throw new Error("token expired", { cause: 401 });


  }
  req.user = userExist;
  return next();

}

