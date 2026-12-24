import { User } from "../models/index.js"

const isAdmin = async (req, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: "Authentication required" })
    }

    const user = await User.findByPk(req.userId)
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Admin access denied. Administrator privileges required." })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(500).json({ message: `Admin check error: ${error.message}` })
  }
}

export default isAdmin
