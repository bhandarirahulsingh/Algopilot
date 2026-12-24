import jwt from "jsonwebtoken"


const isAuth = async (req,res,next) => {
    try {
        let {token} = req.cookies

        if(!token){
            return res.status(400).json({message:"user does not have a token"})
        }
        const verifyToken = jwt.verify(token , process.env.JWT_SECRET)
        
        if(!verifyToken){
            return res.status(400).json({message:"user does not have a valid token"})
        }
        req.userId = verifyToken.userId

        next()
   

    } catch (error) {
        return res.status(500).json({message:`isAuth error ${error}`})
    }
    
}

export const optionalAuth = async (req, res, next) => {
  try {
    const { token } = req.cookies
    if (token) {
      try {
        const verifyToken = jwt.verify(token, process.env.JWT_SECRET)
        if (verifyToken) {
          req.userId = verifyToken.userId
        }
      } catch (e) {
        // Token invalid or expired, continue without userId
      }
    }
    next()
  } catch (error) {
    next()
  }
}

export default isAuth
