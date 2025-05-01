# REST to Kill


[![pipeline status](https://gitlab.com/ucd-cs-rem/comp30220-2025/rest-to-kill/badges/main/pipeline.svg)](https://gitlab.com/ucd-cs-rem/comp30220-2025/rest-to-kill/-/commits/main)

- Fionn Murray (20204372) (fionn.murray2@ucdconnect.ie)
- Alexey Budnyev (21339913) (alexey.budnyev@ucdconnect.ie)
- Luke King (21327413) (luke.king@ucdconnect.ie)


## Project Description

This project is an online marketplace application, comprised of distributed services.
The different services are:
 - Client Frontend
 - Broker
 - User Login/Creation Service
 - Cart Management Service
 - Shop Service(s)

The applications frontend functions using http requests through Broker. All backend services are configured using Eureka for dynamic service discovery. User Service allows creation/login and storage of user accounts, Cart Service allows storage and management of each users personal cart, Shop Service(s) allow individual shop inventory and order taking functions.


## How To Run

The project is fully dockerised. To run the project run the following within the base directory:

`mvn install -pl core`

`mvn compile package`

`docker compose up --build`

This will start the docker compose, initialising all services. Ensure full Eureka service discovery is completed before attempting to use the frontend.

After successful startup, the frontend page can be reached by going to

`localhost:8000`

## Report Link

[Temo Link](https://gitlab.com/ucd-cs-rem/comp30220-2025/rest-to-kill)

## Video Link

[Temp Link](https://gitlab.com/ucd-cs-rem/comp30220-2025/rest-to-kill)

![GIF Description](./fun_times.gif)