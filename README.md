## Project setup
    - npm init
    - npm install express
    - npm install mongoose
    - npm install dotenv
    - npm install bcrypt
    - npm install jsonwebtoken
    - npm install cookie-parser

## Technical Stack
    - Backend: Node.js (Express)
    - Database: MongoDB (Mongoose)
    - Auth: JWT-based authentication
    - Architecture: MVC pattern
    - Security: Password hashing with bcrypt, cookie-based JWT storage
    - Config: .env for secrets & DB connection
    - API Testing : Talend API tester

## Project Structure
    - models/        # Mongoose Schemas
    - controllers/   # Business logic
    - routes/        # Express routers
    - middlewares/   # Auth
    - config/        # DB connection, env setup
    - app.js      # Entry point


## status codes
    - 200 → success
    - 201 → created
    - 400 → Bad Request
    - 403 → forbidden access    
    - 404 → not found
    - 500 → internal server error


## API
  # user router
    - /users/signup ==> Create a new user
    - /users/login ==> Authentication of existed user and jwt token created
    - /users/getProfile ==> Fetch logged in user details
    - /user/updateProfile ==> Updates logged in user details
    - /users/logout ==> Exiting from application by making jwt token to null

  # ca router
    - /ca/clients ==> Fetch all clients of a CA
    - /ca/client/:id ==> Fetch particular client of a CA

  # document router
   Client :
	   - POST document/client/create
	   - GET document/client/fetch
	   - GET document/client/fetch?sentBy=CA
	   - GET document/client/fetch?sentBy=Client
	   - DELETE document/client/delete/:id

	 CA 
	   - POST document/ca/create
	   - GET document/ca/fetch
	   - GET document/ca/fetch?sentBy=CA
	   - GET document/ca/fetch?sentBy=Client
	   - GET document/ca/fetch/:clientId
	   - DELETE document/ca/delete/:id

  # invoice router
   CA 
    - POST : /invoice ==> CA creates new invoice
	  - GET : /invoice ==> CA fetch all invoices
	  - GET : /invoice?status=Pending 
	  - GET : /invoice?status=Paid
	  - GET : /invoice/:id ==> CA fetch specific invoice by using invoice id
   Client
    - GET : /invoice ==> Client fetch all his invoices
	  - GET : /invoice/:id ==> Client fetch specific invoice by using invoice id


  # reminder router
    CA
	    - POST /reminder ==> Create new reminder
      - GET /reminder ==> CA fetch all reminders
	    - GET /reminder/:id ==> Fetch specific reminder
    	- PUT /reminder/:id ==> Update specific reminder
    	- DELETE /remider/:id ==> Delete specific reminder

	  Client
	    - GET /reminder/client ==> Client fetch all his remindes
	    - GET /reminder/clinet/:id ==> Client fetch specific reminder based on reminder id
