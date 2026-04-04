class Car {
  num: number;
  startAt: Date;
  endAt?: Date;

  constructor(num: number) {
    this.num = num;
    this.startAt = new Date();
  }

  parkOut() {
    this.endAt = new Date();
  }

  getDuration(): number {
    if (!this.endAt) return 0;
    return (this.endAt.getTime() - this.startAt.getTime()) / 1000;
  }
}

class Place {
  number: number;
  free: boolean = true;
  car: Car | null = null;

  constructor(number: number) {
    this.number = number;
  }

  park(car: Car) {
    this.car = car;
    this.free = false;
  }

  leave() {
    if (this.car) {
      this.car.parkOut();
    }
    this.car = null;
    this.free = true;
  }
}

class Floor {
  level: number;
  places: Place[] = [];

  constructor(level: number, count: number = 100) {
    this.level = level;
    this.places = Array.from(
      { length: count }, (_, i) => new Place(i + 1),
    );
  }

  freePlaces(): number {
    return this.places.filter(p => p.free).length;
  }

  park(car: Car): boolean {
    const place = this.places.find(p => p.free);
    if (!place) return false;

    place.park(car);
    return true;
  }

  leave(carNum: number): number | null {
    const place = this.places.find(p => p.car?.num === carNum);
    if (!place) return null;

    const duration = place.car?.getDuration() || 0;
    place.leave();
    return duration;
  }
}

class Camera {
  parkplace: Parkplace;

  constructor(parkplace: Parkplace) {
    this.parkplace = parkplace;
  }

  carIn(num: number) {
    const car = new Car(num);
    this.parkplace.park(car);
  }

  carOut(num: number) {
    const duration = this.parkplace.leave(num);
    console.log(`Car ${num} parked ${duration}s`);
  }
}

class Bildschirm {
  showFree(place: Parkplace) {
    console.log(`Free places: ${place.totalFree()}`);
  }
}

class Parkplace {
  floors: Floor[] = [];

  constructor(floorCount: number = 3) {
    this.floors = Array.from(
      { length: floorCount },
      (_, i) => new Floor(i + 1),
    );
  }

  totalPlaces(): number {
    return this.floors.reduce((sum, f) => sum + f.places.length, 0);
  }

  totalFree(): number {
    return this.floors.reduce((sum, f) => sum + f.freePlaces(), 0);
  }

  park(car: Car): boolean {
    for (const floor of this.floors) {
      if (floor.park(car)) return true;
    }
    console.log('No free place!');
    return false;
  }

  leave(carNum: number): number | null {
    for (const floor of this.floors) {
      const duration = floor.leave(carNum);
      if (duration !== null) return duration;
    }
    console.log('Car not found');
    return null;
  }
}


// function testParking() {
//   const park = new Parkplace(3);
//   const camera = new Camera(park);
//   const screen = new Bildschirm();

//   screen.showFree(park);

//   camera.carIn(101);
//   camera.carIn(102);
//   camera.carIn(103);
//   camera.carIn(104);
//   camera.carIn(105);
//   camera.carIn(106);
//   camera.carIn(107);

//   screen.showFree(park);

//   camera.carOut(101);

//   screen.showFree(park);
// }

// testParking();

/**
 * UML diagram
 
### Parkplatz.ts

```mermaid
classDiagram
 class Car {
   -num: number
   -startAt: Date
   -endAt?: Date
   +parkOut()
   +getDuration(): number
 }

 class Place {
   -number: number
   -free: boolean
   -car: Car | null
   +park(car: Car)
   +leave()
 }

 class Floor {
   -level: number
   -places: Place[]
   +freePlaces(): number
   +park(car: Car): boolean
   +leave(carNum: number): number | null
 }

 class Camera {
   -parkplace: Parkplace
   +carIn(num: number)
   +carOut(num: number)
 }

 class Bildschirm {
   +showFree(place: Parkplace)
 }

 class Parkplace {
   -floors: Floor[]
   +totalPlaces(): number
   +totalFree(): number
   +park(car: Car): boolean
   +leave(carNum: number): number | null
 }

 Car "1" -- "*" Place : has
 Floor "*" -- "*" Place : has
 Parkplace "1" -- "*" Floor : has
 Camera "1" -- "1" Parkplace : controls
 Bildschirm "1" -- "1" Parkplace : displays


```
---

 */

