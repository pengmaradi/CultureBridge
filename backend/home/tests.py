"""
Step 1 — Restrict access At the top of serve():
from django.http import HttpResponseForbidden

if not request.user.is_authenticated or not request.user.is_staff:
    return HttpResponseForbidden("Not allowed")
✅ Step 2 — Handle CRUD via POST
<input type="hidden" name="action" value="create">
🧱 Full working example (CRUD)
def serve(self, request):
    from django.shortcuts import render, redirect
    from django.conf import settings
    from django.contrib.auth import get_user_model
    from django.http import HttpResponseForbidden

    User = get_user_model()

    # 🔐 Security
    if not request.user.is_authenticated or not request.user.is_staff:
        return HttpResponseForbidden("Not allowed")

    # 📌 Query
    users = User.objects.filter(is_active=True, is_superuser=False)

    # 🔁 Handle POST (CRUD)
    if request.method == "POST":
        action = request.POST.get("action")

        # ➕ CREATE
        if action == "create":
            username = request.POST.get("username")
            password = request.POST.get("password")

            if username and password:
                User.objects.create_user(
                    username=username,
                    password=password
                )

        # ✏️ UPDATE
        elif action == "update":
            user_id = request.POST.get("user_id")
            username = request.POST.get("username")

            try:
                user = User.objects.get(id=user_id)
                user.username = username
                user.save()
            except User.DoesNotExist:
                pass

        # ❌ DELETE
        elif action == "delete":
            user_id = request.POST.get("user_id")

            try:
                user = User.objects.get(id=user_id)
                user.delete()
            except User.DoesNotExist:
                pass

        return redirect(request.path)

    # 📄 Render
    return render(request, 'home/home_page.html', {
        "page_title": self.page_title,
        "intro": self.intro,
        "date": self.date,
        "custom_variable": settings.PROJECT_DOMAIN,
        "all_users": users,
        "user_count": users.count(),
    })
🧪 Step 3 — Example template
➕ Create user
<form method="post">
  {% csrf_token %}
  <input type="hidden" name="action" value="create">
  <input type="text" name="username" placeholder="Username">
  <input type="password" name="password" placeholder="Password">
  <button type="submit">Create</button>
</form>
✏️ Update user
{% for user in all_users %}
<form method="post">
  {% csrf_token %}
  <input type="hidden" name="action" value="update">
  <input type="hidden" name="user_id" value="{{ user.id }}">
  <input type="text" name="username" value="{{ user.username }}">
  <button type="submit">Update</button>
</form>
{% endfor %}
❌ Delete user
<form method="post">
  {% csrf_token %}
  <input type="hidden" name="action" value="delete">
  <input type="hidden" name="user_id" value="{{ user.id }}">
  <button type="submit">Delete</button>
</form>
🚀 Improvements (if you want higher quality)
from django import forms
Page.serve()

"""


# # from home.models import HomePage
# #
# # from wagtail.models import Page, Site
# # from wagtail.test.utils import WagtailPageTestCase
# import logging
# import syslog
# from typing import Callable, Dict, Any, Protocol
# from dataclasses import dataclass
# from abc import ABC, abstractmethod
#
# class Logger(Protocol):
#     def __init__(self, filters, handlers):
#         self.filters = filters
#         self.handlers = handlers
#
#     def log(self, message: str) -> None:
#         if all(f.match(message) for f in self.filters):
#             for h in self.handlers:
#                 h.emit(message)
# class DabaseConnection(ABC):
#     @abstractmethod
#     def query(self, query: str) -> Dict[str, Any]:
#         pass
#
#     @abstractmethod
#     def Config(self):
#         pass
#
#     @abstractmethod
#     def execute(self, query: str) -> Dict[str, Any]:
#         pass
#
#
# class TextFilter:
#     def __init__(self, pattern):
#         self.pattern = pattern
#
#     def match(self, text):
#         return self.pattern in text
#
# class FileFilter:
#     def __init__(self, file):
#         self.file = file
#
#     def emit(self, message):
#         self.file.write(message + "\n")
#         self.file.flush()
#
# class SoketHandler:
#     def __init__(self, sock):
#         self.sock = sock
#     def emit(self, message):
#         self.sock.sendall((message + "\n").encode('ascli'))
#
# class SysLogHandler(SoketHandler):
#     def __init__(self, priority):
#         self.priority = priority
#
#     def emit(self, message):
#         syslog.syslog(syslog.priority, message)
#
# print("._" * 30)
#
#
# print("._" * 30)
# @dataclass
# class Component:
#     name: str
#     behavior: Dict[str, Any]
#
# class Entity:
#     def __init__(self, components: list[Component]):
#         self.components = { c.name: c for c in components }
#
#     def perform(self, action: str):
#         return [c.behavior.get(action) for c in self.components.values() if action in c.behavior]
#
# movement = Component("movement", {"move": "flying"})
# color = Component("color", {"color": "red"})
# sound = Component("sound", {"make_sound": "roar"})
# dragon = Entity([movement, color, sound])
#
# print(dragon.perform("move"))
#
# print("*" * 30)
#
# class Animal:
#     def __init__(self, move_strategy: Callable, sound_strategy: Callable):
#         self.move = move_strategy
#         self.sound = sound_strategy
#
#     def act(self):
#         return f"{self.move()} {self.sound()}"
#
# # lambda 是 Python 中创建匿名函数（没有名字的函数）的关键字。
# # Λλ
# # def fly():
# #   return "Fly"
# fly = lambda: "Fly"
#
# swim = lambda: "Swim"
# bark = lambda: "Bark"
# meow = lambda: "Meow"
#
# dog_fish = Animal(swim, bark)
# print(dog_fish.act())
#
# print("=" * 30)
#
#
# class Coffee:
#     def const(self):
#         return 5
#
#     def description(self):
#         return "Base Coffee"
#
# class CoffeeDecorator(Coffee):
#     def __init__(self, coffee: Coffee):
#         self._coffee = coffee
#
#     def const(self):
#         return self.coffee._const()
#
#     def description(self):
#         return self._coffee.description()
#
# class Milk(CoffeeDecorator):
#     def const(self):
#         return self._coffee.const() + 1.5
#     def description(self):
#         return self._coffee.description() + ", Milk"
#
# class Sugar(CoffeeDecorator):
#     def const(self):
#         return self._coffee.const() + 0.5
#
#     def description(self):
#         return self._coffee.description() + ", Sugar"
#
# class Whip(CoffeeDecorator):
#     def const(self):
#         return self._coffee.const() + 2
#     def description(self):
#         return self._coffee.description() + ", Whip"
#
# basic = Coffee()
# print(f"{basic.description()}: {basic.const()}")
# with_milk = Milk(basic)
# print(f"{with_milk.description()}: {with_milk.const()}")
# with_milk_sugar = Sugar(Milk(basic))
# print(f"{with_milk_sugar.description()}: {with_milk_sugar.const()}")
#
# deluxe = Whip(Sugar(Milk(basic)))
# print(f"{deluxe.description()}: {deluxe.const()}")
