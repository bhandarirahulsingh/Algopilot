import dotenv from "dotenv"
dotenv.config()
import { Question } from "../models/index.js"

async function convertSnippets() {
  try {
    const questions = await Question.findAll()
    let count = 0

    for (const q of questions) {
      const jsMatch = q.snippet_js.match(/function\s+solve\s*\([^)]*\)/)
      const pyMatch = q.snippet_python.match(/def\s+solve\s*\([^)]*\):/)
      const cppMatch = q.snippet_cpp.match(/([a-zA-Z0-9_<>[\]]+)\s+solve\s*\([^)]*\)/)
      const javaMatch = q.snippet_java.match(/public\s+static\s+([a-zA-Z0-9_<>[\]]+)\s+solve\s*\([^)]*\)/)

      if (jsMatch && pyMatch && cppMatch && javaMatch) {
        const jsSig = jsMatch[0]
        const pySig = pyMatch[0]
        const cppType = cppMatch[1].trim()
        const cppFullSig = cppMatch[0].trim()
        const javaType = javaMatch[1].trim()
        const javaFullSig = javaMatch[0].trim()

        let cppRet = "return {};"
        if (cppType === "int") cppRet = "return 0;"
        else if (cppType === "bool") cppRet = "return false;"
        else if (cppType === "string") cppRet = 'return "";'

        let javaRet = "return new int[]{};"
        if (javaType === "int") javaRet = "return 0;"
        else if (javaType === "boolean") javaRet = "return false;"
        else if (javaType === "String") javaRet = 'return "";'
        else if (javaType === "int[][]") javaRet = "return new int[][]{};"
        else if (javaType === "String[][]") javaRet = "return new String[][]{};"

        const newJs = `${jsSig} {\n  // Write your code here\n  \n}`
        const newPy = `${pySig}\n    # Write your code here\n    pass`
        const newCpp = `${cppFullSig} {\n    // Write your code here\n    ${cppRet}\n}`
        const newJava = `class Solution {\n    ${javaFullSig} {\n        // Write your code here\n        ${javaRet}\n    }\n}`

        // Save reference solution into solution_explanation if not already present
        let solExp = q.solution_explanation || ""
        if (!solExp.includes("```")) {
          solExp = `### Solution Overview\n${solExp}\n\n#### Reference Solution (JavaScript)\n\`\`\`javascript\n${q.snippet_js}\n\`\`\`\n\n#### Reference Solution (Python)\n\`\`\`python\n${q.snippet_python}\n\`\`\``
        }

        q.snippet_js = newJs
        q.snippet_python = newPy
        q.snippet_cpp = newCpp
        q.snippet_java = newJava
        q.solution_explanation = solExp

        await q.save()
        count++
      }
    }

    console.log(`✅ Successfully converted ${count} questions to clean starter boilerplates!`)
    process.exit(0)
  } catch (err) {
    console.error("Conversion failed:", err)
    process.exit(1)
  }
}

convertSnippets()
