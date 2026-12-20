require_relative 'lib/opicalc'

Gem::Specification.new do |spec|
  spec.name = 'opicalc'
  spec.version = OpiCalc::VERSION
  spec.summary = 'Ruby client for the OpiCalc Clinical & Drug API'
  spec.description = 'Server-side access to structured drug data, interactions, supported calculations and guidelines.'
  spec.authors = ['OpiCalc']
  spec.email = 'hello@opicalc.com'
  spec.homepage = 'https://www.opicalc.com/developers'
  spec.license = 'MIT'
  spec.required_ruby_version = '>= 2.6'
  spec.files = Dir['lib/**/*.rb', 'README.md', 'LICENSE']
  spec.require_paths = ['lib']
end
