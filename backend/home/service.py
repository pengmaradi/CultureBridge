
from abc import ABC, abstractmethod

# 适配器模式 (Adapter Pattern)
"""
适配器模式的核心作用是“兼容”。
它解决子类爆炸的逻辑稍有不同：它防止了为了兼容新接口而不得不去派生大量子类的情况。
-> 场景：你有一个现有的系统接受 OldInterface。现在引进了 5 个第三方库，每个库的接口都不同。
-> 不好的做法：为每个第三方库写一个子类去继承并重构你的系统逻辑。
-> 适配器的做法：创建一个“中间层”适配器，将第三方接口转换为你系统所需的标准接口。

# 你的系统需要的标准接口
class StandardTarget:
    def request(self):
        return "Standard behavior"

# 第三方不兼容的类
class FactoryThirdPartyLib:
    def specific_request(self):
        return "Fancy behavior"

# 适配器：通过组合来兼容，而不是继承
class Adapter(StandardTarget):
    def __init__(self, fancy_lib: FactoryThirdPartyLib):
        self.fancy_lib = fancy_lib
    def request(self):
        return self.fancy_lib.specific_request()
"""

# 超越传统 GoF（四人帮）的设计模式 Beyond the Gang of Four patterns -- Favor Composition over Inheritance (优先使用组合而非继承)
"""
A. 实体组件系统 (Entity Component System, ECS)
B. 鸭子类型 (Duck Typing) 与 协议 (Protocols)
C. 数据驱动设计 (Data-Driven Design)
"""

# Bridge Pattern 桥接模式 抽象部分与实现部分分离
# Decorator Pattern 装饰器模式
# Strategy Pattern 策略模式
# Mixins 混入 —— Python 特色方案
"""
虽然 Mixin 仍然是继承，但它通过多重继承将功能拆分成微小的模块。
相比深层的继承树，扁平的 Mixin 结构更容易维护。
"""

class Reader(ABC):
    @abstractmethod
    def read(self):
        pass

class FileReader(Reader):
    def read(self):
        return "Reading from file"

class DatabaseReader(Reader):
    def read(self):
        return "Reading from database"

class Processor:
    def __init__(self, reader: Reader):
        self.reader = reader

    def process(self):
        print(self.reader.read())

class ApiClient:
    def __init__(self, api_key):
        self.api_key = api_key

    def fetch_data(self):
        return {"data": "some value"}

class Service:
    def __init__(self, client: ApiClient):
        self.client = client

    def get_info(self):
        return self.client.fetch_data()

api_client = ApiClient(api_key="secret_123")
service = Service(client=api_client)
file_processor = Processor(reader=FileReader())
db_processor = Processor(reader=DatabaseReader())
