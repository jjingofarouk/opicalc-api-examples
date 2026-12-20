// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "OpiCalc",
    platforms: [.macOS(.v12), .iOS(.v15), .tvOS(.v15), .watchOS(.v8)],
    products: [.library(name: "OpiCalcClient", targets: ["OpiCalcClient"])],
    targets: [
        .target(name: "OpiCalcClient"),
        .testTarget(name: "OpiCalcClientTests", dependencies: ["OpiCalcClient"])
    ]
)
