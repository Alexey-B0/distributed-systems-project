# React frontend for rest-to-kill
## created on a node.js platform

### Running the project:

To run the project, make sure to have a node environment installed (while docker isn't a thing). This was developed on node version 20.11.1 if you want to be precise, but should run with previous node versions (I would not push it past 18.19.1)

run `npm install` in the client directory to download the node dependencies

to run client, run `npm run dev` then go to http://localhost:8000 to access the client frontend

run `npm test` to run and observe unit tests

Alternitavely, have node installed and run `bash ./run_client.sh` to execute commands to start up the client

There is also a functionality to test code coverage. Simply run `npm run test:coverage`, then, go to client->coverage->Icov-report->index.html

Run this html file locally (like live server in vscode) and navigate the site to view codebase coverage


![GIF Description](../fun_times.gif)