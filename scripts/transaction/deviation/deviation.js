import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

export const options = {
  vus: 100,      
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

  const DeviationAPI_1 = 'https://q100-api-staging.biofarma.co.id/em-physical/deviations/facilities?start_date=%222024-12-31T17:00:00.000Z%22&end_date=%222025-10-08T16:59:59.999Z%22&page=1&facilityName=&limit=10';
  const DeviationAPI_1_res = http.get(DeviationAPI_1, {
    headers: apiHeaders, 
    tags: { name: 'DeviationAPI_1' } 
  });

  check(DeviationAPI_1_res, {
    'DeviationAPI_1: status is 200': (r) => r.status === 200,
  });

  if (DeviationAPI_1_res.status !== 200) {
      console.error(`[VU ${__VU}]: DeviationAPI_1 failed with status ${DeviationAPI_1_res.status}. Body: ${DeviationAPI_1_res.body}`);
  }


  const DeviationAPI_2 = 'https://q100-api-staging.biofarma.co.id/em-physical/deviations?page=1&limit=10&filter[roomId][eq]=3676&filter[createdAt][between]=2024-12-31T17:00:00.000Z,2025-10-08T16:59:59.000Z&sort=-createdAt';
  const DeviationAPI_2_res = http.get(DeviationAPI_2, {
    headers: apiHeaders, 
    tags: { name: 'DeviationAPI_2' } 
  });

  check(DeviationAPI_2_res, {
    'DeviationAPI_2: status is 200': (r) => r.status === 200,
  });

  if (DeviationAPI_2_res.status !== 200) {
      console.error(`[VU ${__VU}]: DeviationAPI_2 failed with status ${DeviationAPI_2_res.status}. Body: ${DeviationAPI_2_res.body}`);
  }

  const DeviationAPI_3 = 'https://q100-api-staging.biofarma.co.id/em-physical/deviations/8cf4c6db-d05c-4b2b-a407-c9d0772cb487/history';
  const DeviationAPI_3_res = http.get(DeviationAPI_3, {
    headers: apiHeaders, 
    tags: { name: 'DeviationAPI_3' } 
  });

  check(DeviationAPI_3_res, {
    'DeviationAPI_3: status is 200': (r) => r.status === 200,
  });

  if (DeviationAPI_3_res.status !== 200) {
      console.error(`[VU ${__VU}]: DeviationAPI_3 failed with status ${DeviationAPI_3_res.status}. Body: ${DeviationAPI_3_res.body}`);
  }


  const DeviationAPI_4 = 'https://q100-api-staging.biofarma.co.id/em-physical/deviations/708352fa-4102-4a6b-99b1-515c3c086f92';
  const DeviationAPI_4_res = http.get(DeviationAPI_4, {
    headers: apiHeaders, 
    tags: { name: 'DeviationAPI_4' } 
  });

  check(DeviationAPI_4_res, {
    'DeviationAPI_4: status is 200': (r) => r.status === 200,
  });

  if (DeviationAPI_4_res.status !== 200) {
      console.error(`[VU ${__VU}]: DeviationAPI_4 failed with status ${DeviationAPI_4_res.status}. Body: ${DeviationAPI_4_res.body}`);
  }
  sleep(); 
}




export function handleSummary(data) {
  return {
    "report.html": htmlReport(data),
  };
}