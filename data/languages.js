// The twelve languages used by the blog articles and the comparison page.
// Each entry holds the code, its output, the install page and the facts.
// Facts are written by hand: check them against each language's official docs
// before publishing. Usage and ranking figures are in usage-data.js.
window.LANGUAGES = [
  {
    name: 'Rust',
    install: 'https://www.rust-lang.org/tools/install',
    file: 'main.rs',
    code: 'fn main() {\n    println!("Hello, World!");\n}',
    output: { label: 'Output (rustc, run on Linux)', text: 'Hello, World!' },
    typing: 'static',
    runsAs: 'compiled to native code',
    needs: 'nothing extra to run',
    released: 2015
  },
  {
    name: 'Go',
    install: 'https://go.dev/doc/install',
    file: 'main.go',
    code: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, World!")\n}',
    output: { label: 'Output', text: 'Not captured yet' },
    typing: 'static',
    runsAs: 'compiled to native code',
    needs: 'nothing extra to run',
    released: 2009
  },
  {
    name: 'Python',
    install: 'https://www.python.org/downloads/',
    file: 'hello.py',
    code: 'print("Hello, World!")',
    output: { label: 'Output (python3, run on Linux)', text: 'Hello, World!' },
    typing: 'dynamic',
    runsAs: 'interpreted (bytecode)',
    needs: 'a Python interpreter',
    released: 1991
  },
  {
    name: 'C#',
    install: 'https://dotnet.microsoft.com/download',
    file: 'Program.cs',
    code: 'System.Console.WriteLine("Hello, World!");',
    output: { label: 'Output', text: 'Not captured yet' },
    typing: 'static',
    runsAs: 'compiled to bytecode (CIL), run with a JIT',
    needs: 'the .NET runtime',
    released: 2001
  },
  {
    name: 'PowerShell',
    install: 'https://learn.microsoft.com/powershell/scripting/install/installing-powershell',
    file: 'hello.ps1',
    code: 'Write-Output "Hello, World!"',
    output: { label: 'Output (pwsh, run on Linux)', text: 'Hello, World!' },
    typing: 'dynamic',
    runsAs: 'interpreted script',
    needs: 'PowerShell (pwsh)',
    released: 2006
  },
  {
    name: 'TypeScript',
    install: 'https://www.typescriptlang.org/download/',
    file: 'hello.ts',
    code: 'console.log("Hello, World!");',
    output: { label: 'Output', text: 'Not captured yet' },
    typing: 'static (optional)',
    runsAs: 'compiled to JavaScript',
    needs: 'Node.js or a browser to run the output',
    released: 2012
  },
  {
    name: 'JavaScript',
    install: 'https://nodejs.org/en/download',
    file: 'hello.js',
    code: 'console.log("Hello, World!");',
    output: { label: 'Output', text: 'Not captured yet' },
    typing: 'dynamic',
    runsAs: 'interpreted / JIT in the engine',
    needs: 'a browser or Node.js',
    released: 1995
  },
  {
    name: 'C',
    install: 'https://gcc.gnu.org/install/',
    file: 'main.c',
    code: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, World!\\n");\n    return 0;\n}',
    output: { label: 'Output', text: 'Not captured yet' },
    typing: 'static',
    runsAs: 'compiled to native code',
    needs: 'nothing extra to run',
    released: 1972
  },
  {
    name: 'C++',
    install: 'https://isocpp.org/get-started',
    file: 'main.cpp',
    code: '#include <iostream>\n\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}',
    output: { label: 'Output', text: 'Not captured yet' },
    typing: 'static',
    runsAs: 'compiled to native code',
    needs: 'nothing extra to run',
    released: 1985
  },
  {
    name: 'Bash',
    install: 'https://www.gnu.org/software/bash/',
    file: 'hello.sh',
    code: 'echo "Hello, World!"',
    output: { label: 'Output', text: 'Not captured yet' },
    typing: 'dynamic (text)',
    runsAs: 'interpreted script',
    needs: 'a Bash shell',
    released: 1989
  },
  {
    name: 'Java',
    install: 'https://adoptium.net/installation/',
    file: 'Main.java',
    code: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}',
    output: { label: 'Output', text: 'Not captured yet' },
    typing: 'static',
    runsAs: 'compiled to bytecode, run on the JVM',
    needs: 'a Java runtime (JVM)',
    released: 1995
  },
  {
    name: 'PHP',
    install: 'https://www.php.net/manual/en/install.php',
    file: 'hello.php',
    code: '<?php\necho "Hello, World!\\n";',
    output: { label: 'Output', text: 'Not captured yet' },
    typing: 'dynamic',
    runsAs: 'interpreted (Zend engine)',
    needs: 'a PHP runtime',
    released: 1995
  }
];
