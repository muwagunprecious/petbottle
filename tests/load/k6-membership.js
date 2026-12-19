import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:3001';

export const options = {
  scenarios: {
    homepage_2000: {
      executor: 'constant-vus',
      vus: 2000,
      duration: '20s',
      exec: 'visitHomepage',
    },
    campaign_2000: {
      executor: 'constant-vus',
      vus: 500,
      duration: '15s',
      startTime: '22s',
      exec: 'visitCampaign',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<2000'],
  },
};

export function visitHomepage() {
  const res = http.get(`${BASE_URL}/`);
  check(res, { 'homepage status 200': (r) => r.status === 200 });
  sleep(0.5);
}

export function visitCampaign() {
  const routes = ['/story', '/mission', '/referral-terms', '/privacy'];
  const route = routes[Math.floor(Math.random() * routes.length)];
  const res = http.get(`${BASE_URL}${route}`);
  check(res, { 'campaign status 200': (r) => r.status === 200 });
  sleep(0.5);
}
