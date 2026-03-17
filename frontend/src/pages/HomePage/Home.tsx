import React from 'react'

function Home() {
  return (
    <>
        <title>page of home</title>

        <div className="h-screen">
        <h2>grid-template-rows</h2>
        <div className="grid grid-flow-col grid-rows-10 md:grid-rows-6 lg:grid-rows-6 gap-4">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="p-2 bg-sky-400/50 rounded">Item {i + 1}</div>
          ))}
        </div>
      </div>

      <div className="h-screem">
        <h2>grid-template-columns</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="p-2 bg-sky-300/50 rounded">Item {i + 1}</div>
          ))}
        </div>
      </div>
    </>
  )
}

export default Home