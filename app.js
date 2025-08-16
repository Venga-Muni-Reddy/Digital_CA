const express = require('express')
const dotenv = require('dotenv')
const connectDB = require('./config/databaseConnection.js')
const userRouter = require('./routes/userRouter.js')
const caRouter = require('./routes/clientRouter.js')
const documentRouter = require('./routes/documentRouter.js')
const invoiceRouter = require('./routes/invoiceRouter.js')
const reminderRouter = require('./routes/reminderRouter.js')
const cookieParser = require('cookie-parser');


dotenv.config()

const app = express()

app.use(cookieParser())
app.use(express.json())
app.use('/users', userRouter)
app.use('/ca', caRouter)
app.use('/document',documentRouter)
app.use('/invoice',invoiceRouter)
app.use('/reminder',reminderRouter)

connectDB()
    .then(()=>{
        app.listen(process.env.PORT,()=>{
            console.log(`Server is running on port ${process.env.PORT}`)
        })
    })
    .catch((error)=>{
        console.error("Error connecting to the database:", error.message)
    })


