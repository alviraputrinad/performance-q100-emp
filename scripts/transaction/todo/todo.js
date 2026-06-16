import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

export const options = {
  vus:100,      
  duration: '60s', 
  thresholds: {
    http_req_failed: ['rate<0.01'], 
    http_req_duration: ['p(90)<3000'],
  },
};
export function setup() {
  console.log('Running setup: Attempting to obtain authentication token...');

  const loginUrl = 'https://q100-api-staging.biofarma.co.id/auam/v1/Auth/Login';
  const credentials = {
    userName: "2191",
    password: "bi0farma",
    applicationCode: "AC-046",
    isForce: true
  };

  const commonHeaders = {
    'Content-Type': 'application/json',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    'Referer': 'https://q100-staging.biofarma.co.id/', 
    'Origin': 'https://q100-staging.biofarma.co.id/' 
  };

  const loginRes = http.post(loginUrl, JSON.stringify(credentials), {
    headers: commonHeaders,
    tags: { name: 'Auth_Login_Request_Setup' } 
  });

  check(loginRes, {
    'Setup: Login status is 200': (r) => r.status === 200,
    'Setup: Login response contains token property': (r) => {
        try {
            const body = r.json();
            return body && (body.data[0].accessToken || (body.data && body.data[0].accessToken));
        } catch (e) {
            console.error(`Error parsing login response JSON in setup: ${e}`);
            console.error(`Raw login response body: ${loginRes.body}`);
            return false;
        }
    },
  });

  if (loginRes.status === 200) {
    try {
        const body = loginRes.json();
        let token = null;
        if (Array.isArray(body.data) && body.data.length > 0) {
            token = body.data[0].accessToken;
        }
        if (token) {
            console.log('Authentication token obtained successfully in setup.');
            return { token: token, commonHeaders: commonHeaders }; 
        } else {
            console.error(`Login successful (200) but 'accessToken' property not found in data[0]. Body: ${JSON.stringify(body)}`);
            throw new Error('Could not extract accessToken from login response in setup.');
        }
    } catch (e) {
        console.error(`Failed to parse login response or extract accessToken in setup: ${e}. Raw body: ${loginRes.body}`);
        throw new Error('Failed to process login response in setup.');
    }
  } else {
    console.error(`Failed to obtain token in setup. Status: ${loginRes.status}, Body: ${loginRes.body}`);
    throw new Error('Authentication failed in setup. Test aborted.');
  }
}

export default function (data) {
  if (!data || !data.token || !data.commonHeaders) {
    console.error(`[VU ${__VU}]: No token or common headers available from setup. Skipping request.`);
    sleep(1);
    return;
  }
  const apiHeaders = {
    ...data.commonHeaders, 
    Authorization: `Bearer ${data.token}`,
  };

  const ToDoAPI_1 = 'https://q100-api-staging.biofarma.co.id/em-physical/rooms/todo?page=1&limit=999';
  const ToDoAPI_1_res = http.get(ToDoAPI_1, {
    headers: apiHeaders, 
    tags: { name: 'ToDoAPI_1' } 
  });

  check(ToDoAPI_1_res, {
    'ToDoAPI_1: status is 200': (r) => r.status === 200,
  });

  if (ToDoAPI_1_res.status !== 200) {
      console.error(`[VU ${__VU}]: ToDoAPI_1 failed with status ${ToDoAPI_1_res.status}. Body: ${ToDoAPI_1_res.body}`);
  }
  sleep(1);
  const TodoAPI_2 = 'https://q100-api-staging.biofarma.co.id/em-physical/rooms/';
  const TodoAPI_2_res = http.get(TodoAPI_2, {
    headers: apiHeaders, 
    tags: { name: 'ToDoAPI_2' }
  });

  check(TodoAPI_2_res, {
    'ToDoAPI_2: status is 200': (r) => r.status === 200,
  });

  if (TodoAPI_2_res.status !== 200) {
      console.error(`[VU ${__VU}]: TodoAPI_2 failed with status ${TodoAPI_2_res.status}. Body: ${TodoAPI_2_res.body}`);
  }  


  const TodoAPI_3 = 'https://q100-api-staging.biofarma.co.id/em-physical/carts?page=1&limit=100';
  const TodoAPI_3_res = http.get(TodoAPI_3, {
    headers: apiHeaders, 
    tags: { name: 'ToDoAPI_3' }
  });

  check(TodoAPI_3_res, {
    'ToDoAPI_3: status is 200': (r) => r.status === 200,
  });

  if (TodoAPI_3_res.status !== 200) {
      console.error(`[VU ${__VU}]: TodoAPI_3 failed with status ${TodoAPI_3_res.status}. Body: ${TodoAPI_3_res.body}`);
  }  

  const TodoAPI_4 = 'https://q100-api-staging.biofarma.co.id/em-physical/monitors/statistics?filter[roomId][eq]=&filter[date][between]=2025-01-01,+2025-10-08&filter[status][eq]=verified';
  const TodoAPI_4_res = http.get(TodoAPI_4, {
    headers: apiHeaders, 
    tags: { name: 'ToDoAPI_3' }
  });

  check(TodoAPI_4_res, {
    'TodoAPI_4: status is 200': (r) => r.status === 200,
  });

  if (TodoAPI_4_res.status !== 200) {
      console.error(`[VU ${__VU}]: TodoAPI_4 failed with status ${TodoAPI_4_res.status}. Body: ${TodoAPI_4_res.body}`);
  }  
 sleep(1); 
 const TodoAPI_5 = 'https://q100-api-staging.biofarma.co.id/em-physical/rooms/3689';
 const TodoAPI_5_res = http.get(TodoAPI_5, {
   headers: apiHeaders,
   tags: { name: 'ToDoAPI_3' }
 });


 check(TodoAPI_5_res, {
   'TodoAPI_5: status is 200': (r) => r.status === 200,
 });


 if (TodoAPI_5_res.status !== 200) {
     console.error(`[VU ${__VU}]: TodoAPI_5 failed with status ${TodoAPI_5_res.status}. Body: ${TodoAPI_5_res.body}`);
 } 

  sleep(1); 
}


export function handleSummary(data) {
  return {
    "report.html": htmlReport(data),
  };
}