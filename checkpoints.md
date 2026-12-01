## Primary Backend
a. make an endpoint for receiving prompt and project id, in which this prompt needs to be executed. <br/>
b. now we can check if project already exists, if it doesn't, then we can make a new project. <br/>
c. now we can check if there is any active sandbox for this project, if there isn't create a new e2b sandbox, and store the sandbox id in the database. <br/>
d. now we can call the orhestrator service to spin up a new node, we need to send project id and prompt. <br/>

## Orchestrator Backend
a. it will have an api which will accept a projectId and prompt, and its job is to assign worker node for this project. <br/>
b. first, it will check for this project, if there is already an active node/worker, which is currently working on it. <br/>
c. if yes, then it will get the ip of the worker node, and call the api of that node and send the prompt and projectId. <br/>
d. if no, then it will first check in the db which node has least cpu usage and will call the api of that node/worker and update the project table and add the active node id as the id of that node.

(trivia: it will call the worker/node api with the project id and the prompt AGAIN).

## Node/Worker Backend
a. first of all, it will have an in-memory variable, which will have a key as string, which is the projectId and value will be an agent class which will process that prompt. <br/>
b. it will have an api which will get the project id and the prompt, and its job is to add that prompt to the agent loop of that project. <br/>
c. now, if the project id doesn't exists in the Map, it will create a new entry and intialize a new agent class for that project id and add the entry in the variable for that project id, pass the prompt to the agent class and call the run loop function. <br/>
d. but if it does have the project id in the map, then we will simply add the prompt to that class. <br/>

## Agent class design
a. we have some properties in this class: messages, projectId <br/>
b. in the constructor, we can get the project id. <br/>
c. we should have a public function as initContext, which will be called right after we initialize the class, and pass the prompt that we received in the api, now this function will first fetch all the messages from database and add those messages in the message variable in the class. <br/>
d. api controller should first push the prompt in the message variable of the object and then call the runLoop function which will start the while loop. <br/>
e. now, currently this agent class has steering architecture but we can make it like queue also, we just need to a new variable in the class "pendingMessages" and add another while loop for the pending messages array after the agent loop.
f. also we need to stream the conversation of this loop with the frontend, so we need to add some kind of pub/sub, because there can be many subscribers to the same project id. <br/>