import { LexerRule, LexerStates } from "./types";

export class CocoLexerGenerator {
  private rules: Record<string, LexerRule>;
  private states: LexerStates;

  constructor(rules: Record<string, LexerRule>, states: LexerStates) {
    this.rules = rules;
    this.states = states;
  }

  public generate(lexerName: string = "Lexer"): string {
    let code = `class ${lexerName}\n`;
    code += `  def initialize(self, input_string, callback = null)\n`;
    code += `    self.$offset = 0\n`;
    code += `    self.$state = "initial"\n`;
    code += `    self.input = input_string\n`;
    code += `    self.tokens = []\n`;
    code += `    self.callback = callback\n`;
    code += `  \n`;

    // Add helper methods to the Coco class
    code += `  // Helper to get string length\n`;
    code += `  def c(self, val)\n`;
    code += `    return typeof val === 'string' ? val : ''\n`;
    code += `  \n`;
    
    code += `  // Match exact string\n`;
    code += `  def text(self, val)\n`;
    code += `    $offset = self.$offset\n`;
    code += `    val_ = self.c(val)\n`;
    code += `    if self.input.slice($offset, $offset + val_.length) == val_\n`;
    code += `      self.$offset += val_.length\n`;
    code += `      return val_\n`;
    code += `    else\n`;
    code += `      return null\n`;
    code += `  \n`;

    code += `  // Match exact case-insensitive string\n`;
    code += `  def text_i(self, val)\n`;
    code += `    $offset = self.$offset\n`;
    code += `    val_ = self.c(val).toLowerCase()\n`;
    code += `    if self.input.slice($offset, $offset + val_.length).toLowerCase() == val_\n`;
    code += `      self.$offset += val_.length\n`;
    code += `      return self.input.slice($offset, $offset + val_.length)\n`;
    code += `    else\n`;
    code += `      return null\n`;
    code += `  \n`;

    code += `  // Match array of values\n`;
    code += `  def any_of(self, list)\n`;
    code += `    for val in list\n`;
    code += `      res = self.text(val)\n`;
    code += `      if res != null\n`;
    code += `        return res\n`;
    code += `    return null\n`;
    code += `  \n`;

    code += `  // Consume one character\n`;
    code += `  def char(self)\n`;
    code += `    $offset = self.$offset\n`;
    code += `    if $offset < self.input.length\n`;
    code += `      $char = self.input[$offset]\n`;
    code += `      self.$offset += 1\n`;
    code += `      return $char\n`;
    code += `    else\n`;
    code += `      return null\n`;
    code += `  \n`;

    // Create a helper regex runner
    code += `  // Compile regex helpers in the run function\n`;
    code += `  def run(self)\n`;

    // Standard pattern compiles
    code += `    w = (offset) => {\n`;
    code += `      res = /^\\w+/.exec(self.input.slice(offset))\n`;
    code += `      return res\n`;
    code += `    }\n`;
    code += `    d = (offset) => {\n`;
    code += `      res = /^\\d+/.exec(self.input.slice(offset))\n`;
    code += `      return res\n`;
    code += `    }\n`;
    code += `    s = (offset) => {\n`;
    code += `      res = /^\\s+/.exec(self.input.slice(offset))\n`;
    code += `      return res\n`;
    code += `    }\n`;
    code += `    W = (offset) => {\n`;
    code += `      res = /^\\W+/.exec(self.input.slice(offset))\n`;
    code += `      return res\n`;
    code += `    }\n`;
    code += `    D = (offset) => {\n`;
    code += `      res = /^\\D+/.exec(self.input.slice(offset))\n`;
    code += `      return res\n`;
    code += `    }\n`;
    code += `    S_ = (offset) => {\n`;
    code += `      res = /^\\S+/.exec(self.input.slice(offset))\n`;
    code += `      return res\n`;
    code += `    }\n`;

    // Generate custom rule regex helpers
    Object.keys(this.rules).forEach((ruleName) => {
      const rule = this.rules[ruleName];
      if (rule.pattern instanceof RegExp) {
        const flags = rule.pattern.ignoreCase ? "i" : "";
        const source = rule.pattern.source.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
        code += `    re_${ruleName} = (offset) => {\n`;
        code += `      res = /^(?:${source})/${flags}.exec(self.input.slice(offset))\n`;
        code += `      return res\n`;
        code += `    }\n`;
      }
    });

    code += `    state_stack = []\n`;
    code += `    while self.$offset < self.input.length\n`;
    code += `      matched = false\n`;
    code += `      state = self.$state\n`;

    // Loop through states
    const stateNames = Object.keys(this.states);
    stateNames.forEach((stateName, idx) => {
      const cond = idx === 0 ? "if" : "else if";
      code += `      ${cond} state == "${stateName}"\n`;

      const stateRules = this.states[stateName];
      stateRules.forEach((ruleName) => {
        const rule = this.rules[ruleName];
        if (!rule) return;

        code += `        # Rule: ${ruleName}\n`;
        let condStr = "";
        let valStr = "";

        if (rule.pattern instanceof RegExp) {
          code += `        res = re_${ruleName}(self.$offset)\n`;
          condStr = "res != null";
          valStr = "res[0]";
        } else if (typeof rule.pattern === "string") {
          const cleanVal = rule.pattern.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
          if (rule.ignoreCase) {
            code += `        res = self.text_i("${cleanVal}")\n`;
          } else {
            code += `        res = self.text("${cleanVal}")\n`;
          }
          condStr = "res != null";
          valStr = "res";
        } else if (Array.isArray(rule.pattern)) {
          const items = rule.pattern.map((p) => `"${p.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`).join(", ");
          code += `        res = self.any_of([${items}])\n`;
          condStr = "res != null";
          valStr = "res";
        } else if (rule.pattern === "w" || rule.pattern === "\\w+") {
          code += `        res = w(self.$offset)\n`;
          condStr = "res != null";
          valStr = "res[0]";
        } else if (rule.pattern === "d" || rule.pattern === "\\d+") {
          code += `        res = d(self.$offset)\n`;
          condStr = "res != null";
          valStr = "res[0]";
        } else if (rule.pattern === "s" || rule.pattern === "\\s+") {
          code += `        res = s(self.$offset)\n`;
          condStr = "res != null";
          valStr = "res[0]";
        } else if (rule.pattern === "W" || rule.pattern === "\\W+") {
          code += `        res = W(self.$offset)\n`;
          condStr = "res != null";
          valStr = "res[0]";
        } else if (rule.pattern === "D" || rule.pattern === "\\D+") {
          code += `        res = D(self.$offset)\n`;
          condStr = "res != null";
          valStr = "res[0]";
        } else if (rule.pattern === "S" || rule.pattern === "\\S+") {
          code += `        res = S_(self.$offset)\n`;
          condStr = "res != null";
          valStr = "res[0]";
        }

        code += `        if ${condStr}\n`;
        
        // Handle regex matches assignments
        if (rule.pattern instanceof RegExp) {
          code += `          self.$0 = res[0]\n`;
          code += `          for index in range(1, res.length)\n`;
          code += `            self["$" + index] = res[index]\n`;
        } else {
          code += `          self.$0 = res\n`;
          code += `          for index in range(1, 10)\n`;
          code += `            self["$" + index] = null\n`;
        }

        // If regex match, move offset forward by length of match
        if (rule.pattern instanceof RegExp || rule.pattern === "w" || rule.pattern === "\\w+" || rule.pattern === "d" || rule.pattern === "\\d+" || rule.pattern === "s" || rule.pattern === "\\s+" || rule.pattern === "W" || rule.pattern === "\\W+" || rule.pattern === "D" || rule.pattern === "\\D+" || rule.pattern === "S" || rule.pattern === "\\S+") {
          code += `          self.$offset += res[0].length\n`;
        }

        // Apply actions
        if (rule.actions) {
          rule.actions.forEach((act) => {
            if (act.action === "state") {
              code += `          self.$state = "${act.value}"\n`;
            } else if (act.action === "push") {
              code += `          state_stack.push(self.$state)\n`;
              code += `          self.$state = "${act.value}"\n`;
            } else if (act.action === "pop") {
              code += `          if state_stack.length > 0\n`;
              code += `            self.$state = state_stack.pop()\n`;
            } else if (act.action === "callback") {
              const tokenName = act.value || ruleName;
              code += `          token = { type: "${tokenName}", value: ${valStr}, offset: self.$offset - ${valStr}.length }\n`;
              code += `          if self.callback\n`;
              code += `            self.callback(token, self)\n`;
              code += `          else\n`;
              code += `            self.tokens.push(token)\n`;
            }
          });
        } else {
          code += `          token = { type: "${ruleName}", value: ${valStr}, offset: self.$offset - ${valStr}.length }\n`;
          code += `          if self.callback\n`;
          code += `            self.callback(token, self)\n`;
          code += `          else\n`;
          code += `            self.tokens.push(token)\n`;
        }

        code += `          matched = true\n`;
        code += `          continue\n`;
      });
    });

    code += `      if not matched\n`;
    code += `        err_char = self.char()\n`;
    code += `        if err_char != null\n`;
    code += `          token = { type: "ERROR", value: err_char, offset: self.$offset - 1 }\n`;
    code += `          if self.callback\n`;
    code += `            self.callback(token, self)\n`;
    code += `          else\n`;
    code += `            self.tokens.push(token)\n`;
    
    code += `    return self.tokens\n`;

    return code;
  }
}
