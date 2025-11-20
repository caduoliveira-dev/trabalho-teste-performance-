from locust import HttpUser, task
import random

class Pokemon(HttpUser):  
    BASE_URL = "http://nginx-lb:4444"
    
    @task()
    def list_random_page(self):
        page = random.randint(1, 32)
        self.client.get(f"{self.BASE_URL}/pokemon?page={page}&limit=20")