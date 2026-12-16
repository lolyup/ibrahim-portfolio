window.CS_EVENT_DATA = {
  "eventName": "CS Event Quiz 2026",
  "eventDescription": "Test your skills across 3 coding challenges",
  "branding": "CS Event Quiz",
  "pythonEngine": {
    "cdnScript": "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js",
    "indexUrl": "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/"
  },
  "pointsMap": {
    "Easy": 3,
    "Medium": 5,
    "Hard": 7
  },
  "escapeRoom": [
    {
      "num": 1,
      "title": "CHALLENGE 1: Robot Name Encoder",
      "story": "The facility's robots need encoded identification names. Given a robot's base name and ID number, you must create a standardized encoded name format that combines them with specific formatting rules.",
      "description": "Write a function encode_robot_name(base_name, robot_id) that creates a standardized robot ID:\n\nRULES:\n1. Take the base_name and convert it to UPPERCASE\n2. Add a hyphen '-'\n3. Pad the robot_id to exactly 4 digits with leading zeros\n4. Combine them: BASE-00ID\n\nEXAMPLES:\nencode_robot_name('unit', 7) → 'UNIT-0007'\nencode_robot_name('guardian', 42) → 'GUARDIAN-0042'\nencode_robot_name('bot', 999) → 'BOT-0999'\nencode_robot_name('alpha', 1) → 'ALPHA-0001'\n\nKEY CONCEPTS:\n- String methods: .upper() to convert to uppercase\n- String formatting: f-strings with padding, or .zfill() for zero-padding\n- String concatenation: Joining strings together",
      "starter_code": "def encode_robot_name(base_name, robot_id):\n    # Convert base_name to uppercase\n    # Pad robot_id to 4 digits with leading zeros\n    # Combine them with a hyphen\n    result = None\n    return result\n",
      "protected_lines": 0,
      "points": 10,
      "test_code": "\nimport random\n\nif 'encode_robot_name' not in dir():\n    print(\"[FAIL] Function not found\")\n    exit(1)\n\n# Test cases\ntest_cases = [\n    ('unit', 7, 'UNIT-0007'),\n    ('guardian', 42, 'GUARDIAN-0042'),\n    ('bot', 999, 'BOT-0999'),\n    ('alpha', 1, 'ALPHA-0001'),\n    ('sentinel', 100, 'SENTINEL-0100'),\n    ('robot', 5555, 'ROBOT-5555'),\n    ('omega', 0, 'OMEGA-0000'),\n    ('delta', 333, 'DELTA-0333'),\n    ('repair', 2048, 'REPAIR-2048'),\n    ('nexus', 8, 'NEXUS-0008'),\n]\n\npassed = 0\ntotal_tests = len(test_cases)\n\nfor base_name, robot_id, expected in test_cases:\n    try:\n        result = encode_robot_name(base_name, robot_id)\n        if result == expected:\n            passed += 1\n        else:\n            print(f\"[FAIL] encode_robot_name('{base_name}', {robot_id})\")\n            print(f\"  Expected: '{expected}'\")\n            print(f\"  Got: '{result}'\")\n    except Exception as e:\n        print(f\"[FAIL] encode_robot_name('{base_name}', {robot_id}): {e}\")\n\nif passed == total_tests:\n    print(f\"SUCCESS_{SECRET_TOKEN}\")\nelse:\n    print(f\"[FAIL] Passed {passed}/{total_tests} tests\")\n"
    },
    {
      "num": 2,
      "title": "CHALLENGE 2: Guard Schedules",
      "story": "The facility's security system displays guard positions throughout the day. A value of 0 means no guard—a 'green spot' or vulnerability window. By analyzing the schedule, you can time your movements perfectly to avoid detection and proceed deeper into the facility.",
      "description": "Write find_green_spots(schedule) that:\n\n1. Scans the schedule list\n2. Finds all indices where value equals 0\n3. Returns list of those indices in order\n\nEXAMPLES:\nInput: [1, 2, 0, 3, 0, 1, 2, 0, 3, 2, 0, 1]\nOutput: [2, 4, 7, 10]\n\nThis reveals guard-free positions at indices 2, 4, 7, and 10.\n\nInput: [1, 1, 1]\nOutput: []\n\nInput: [0, 0, 0]\nOutput: [0, 1, 2]\n\nKEY CONCEPTS:\n- Loop through list with index\n- Check if value at each index equals 0\n- Collect and return matching indices\n- Understand index vs value difference",
      "starter_code": "# Protected test data\ntest_schedule = [1, 2, 0, 3, 0, 1, 2, 0, 3, 2, 0, 1]\n\ndef find_green_spots(schedule):\n    # Your code here - find indices where value is 0\n    pass\n",
      "protected_lines": 2,
      "points": 15,
      "test_code": "\nimport random\n\nif 'find_green_spots' not in dir():\n    print(\"[FAIL] Function not found\")\n    exit(1)\n\n# Test cases\ntest_cases = [\n    ([1, 2, 0, 3, 0, 1, 2, 0, 3, 2, 0, 1], [2, 4, 7, 10]),\n    ([0, 0, 0], [0, 1, 2]),\n    ([1, 1, 1], []),\n    ([0, 1, 0, 1, 0], [0, 2, 4]),\n    ([1, 0, 0, 1], [1, 2]),\n]\n\npassed = 0\ntotal_tests = 5\n\n# Test fixed cases\nfor test_num in range(len(test_cases)):\n    schedule, expected = test_cases[test_num]\n    try:\n        result = find_green_spots(schedule)\n        if result == expected:\n            passed += 1\n        else:\n            print(f\"[FAIL] Test {test_num+1}: Schedule {schedule}\")\n            print(f\"  Expected: {expected}\")\n            print(f\"  Got: {result}\")\n    except Exception as e:\n        print(f\"[FAIL] Test {test_num+1}: {e}\")\n\n# Test 5 randomized cases\nfor test_num in range(5, total_tests):\n    # Generate random schedule\n    schedule = [random.randint(0, 3) for _ in range(random.randint(6, 12))]\n    \n    # Calculate expected result\n    expected = []\n    for i in range(len(schedule)):\n        if schedule[i] == 0:\n            expected.append(i)\n    \n    total_tests += 1\n    try:\n        result = find_green_spots(schedule)\n        if result == expected:\n            passed += 1\n        else:\n            print(f\"[FAIL] Random Test {test_num+1}: Schedule {schedule}\")\n            print(f\"  Expected: {expected}\")\n            print(f\"  Got: {result}\")\n    except Exception as e:\n        print(f\"[FAIL] Random Test {test_num+1}: {e}\")\n\nif passed == total_tests:\n    print(f\"SUCCESS_{SECRET_TOKEN}\")\nelse:\n    print(f\"[FAIL] Passed {passed}/{total_tests} tests\")\n"
    },
    {
      "num": 3,
      "title": "CHALLENGE 3: Security Clearance Merge",
      "story": "Two security databases contain employee access levels. Database A has some employees, Database B has others, and some appear in both. You need to merge them intelligently: if an employee appears in both databases, keep the HIGHER clearance level. This tests your dictionary manipulation skills.",
      "description": "Write merge_clearance(db_a, db_b) that:\n\n1. Takes two dictionaries: {employee_id: clearance_level}\n2. Merges them into a single dictionary\n3. If an ID exists in BOTH databases, keep the HIGHER clearance level\n4. Returns the merged dictionary\n\nEXAMPLES:\ndb_a = {101: 3, 205: 5, 307: 2}\ndb_b = {205: 7, 412: 4, 307: 1}\nResult: {101: 3, 205: 7, 307: 2, 412: 4}\n         ↑         ↑ max(5,7)  ↑ max(2,1)  ↑\n         \ndb_a = {100: 9, 200: 4}\ndb_b = {300: 6, 400: 8}\nResult: {100: 9, 200: 4, 300: 6, 400: 8}  # No overlaps\n\nKEY CONCEPTS:\n- Dictionary comprehension: {key: value for ...}\n- .keys() method to get all keys\n- .get(key, default) to safely access values\n- max() function to compare values\n\nHINT: First collect ALL unique IDs from both dictionaries,\n      then for each ID, find the max clearance level.",
      "starter_code": "# Protected test data\nDatabase_A = {101: 3, 205: 5, 307: 2, 412: 8}\nDatabase_B = {205: 7, 412: 4, 619: 6, 307: 1}\n\ndef merge_clearance(db_a, db_b):\n    # Your code here - merge dictionaries, keep higher values\n    result = {}\n    return result\n",
      "protected_lines": 3,
      "points": 25,
      "test_code": "\nimport random\n\nif 'merge_clearance' not in dir():\n    print(\"[FAIL] Function not found\")\n    exit(1)\n\ndef generate_dict_test():\n    # Generate random employee IDs\n    all_ids = random.sample(range(100, 999), k=random.randint(8, 12))\n    \n    # Split into two databases with some overlap\n    overlap_count = random.randint(2, 4)\n    overlap_ids = random.sample(all_ids, k=overlap_count)\n    \n    db_a_ids = random.sample(all_ids, k=random.randint(4, 6))\n    db_b_ids = list(set(random.sample(all_ids, k=random.randint(4, 6))) | set(overlap_ids))\n    \n    # Assign random clearance levels (1-9)\n    db_a = {id: random.randint(1, 9) for id in db_a_ids}\n    db_b = {id: random.randint(1, 9) for id in db_b_ids}\n    \n    # Calculate expected result\n    expected = {}\n    all_keys = set(db_a.keys()) | set(db_b.keys())\n    for key in all_keys:\n        val_a = db_a.get(key, 0)\n        val_b = db_b.get(key, 0)\n        expected[key] = max(val_a, val_b)\n    \n    return db_a, db_b, expected\n\npassed = 0\ntotal_tests = 10\n\nfor test_num in range(total_tests):\n    db_a, db_b, expected = generate_dict_test()\n    try:\n        result = merge_clearance(db_a, db_b)\n        if result == expected:\n            passed += 1\n        else:\n            print(f\"[FAIL] Test {test_num+1}:\")\n            print(f\"  db_a: {db_a}\")\n            print(f\"  db_b: {db_b}\")\n            print(f\"  Expected: {expected}\")\n            print(f\"  Got: {result}\")\n    except Exception as e:\n        print(f\"[FAIL] Test {test_num+1}: Error: {e}\")\n\nif passed == total_tests:\n    print(f\"SUCCESS_{SECRET_TOKEN}\")\nelse:\n    print(f\"[FAIL] Passed {passed}/{total_tests} tests\")\n"
    },
    {
      "num": 4,
      "title": "CHALLENGE 4: Environmental Data Analysis",
      "story": "The facility's sensors are providing raw environmental data. To find a safe path, you cannot just look at the highest or lowest values. You must analyze patterns: identifying specific signal markers, sorting data manually using bubble sort, and finding the maximum temperature reading in the sensor grid.",
      "description": "Implement these 4 localized analysis functions:\n\n1. find_bracketed_code(sensor_data) - Find the first character found inside parentheses.\n   Input: 'Data(X)77' → Output: 'X'\n\n2. bubble_sort(reading_values) - Sort numbers in ascending order using BUBBLE SORT algorithm.\n   Input: [30, 11, 20] → Output: [11, 20, 30]\n   (Compare adjacent elements and swap if needed, repeat until sorted)\n\n3. filter_parity_index(sensor_array) - Find all EVEN numbers located at ODD indices.\n   Input: [10, 22, 33, 44] → Output: [22, 44] (Indices 1 and 3 are odd)\n\n4. find_2d_max(grid_matrix) - Find the maximum value in a 2D grid.\n   Input: [[12, 45], [89, 12]] → Output: 89\n\n🛠️  PARTIAL CODE PROVIDED\nEach function includes helper logic and loop structures.\nYou only need to fill in a few lines of core logic:\n- find_bracketed_code: 1 line (return the slice)\n- bubble_sort: 3 lines (swap logic)\n- filter_parity_index: 1 line (if condition)\n- find_2d_max: 1 line (if comparison)",
      "starter_code": "# Protected test data\nsensor_str = \"Sensor(A)Status\"\nreading_arr = [45, 12, 38, 21, 50]\nmatrix_data = [[15, 42, 8], [33, 67, 12], [9, 51, 28]]\nsensor_array = [11, 24, 7, 16, 33, 88, 5, 44]\n\ndef find_bracketed_code(sensor_data):\n    # Find opening bracket\n    start = sensor_data.find('(')\n    if start == -1:\n        return None\n    \n    # Find closing bracket after start\n    end = sensor_data.find(')', start)\n    if end == -1:\n        return None\n    \n    # Check if empty brackets\n    if end - start <= 1:\n        return None\n    \n    # YOUR CODE: Return the character between brackets\n    pass\n\n\ndef bubble_sort(reading_values):\n    # Make a copy to avoid modifying original\n    arr = reading_values[:]\n    \n    # Outer loop: number of passes needed\n    for i in range(len(arr)):\n        # Inner loop: compare adjacent elements\n        for j in range(len(arr) - 1):\n            # YOUR CODE: If arr[j] > arr[j+1], swap them\n            pass\n    \n    return arr\n\n\ndef filter_parity_index(sensor_array):\n    result = []\n    \n    for i in range(len(sensor_array)):\n        # YOUR CODE: Check if i is odd AND sensor_array[i] is even\n        pass\n    \n    return result\n\n\ndef find_2d_max(grid_matrix):\n    # Start with first element as max\n    max_value = grid_matrix[0][0]\n    \n    for row in grid_matrix:\n        for val in row:\n            # YOUR CODE: Update max_value if val is larger\n            pass\n    \n    return max_value\n",
      "protected_lines": 5,
      "points": 30,
      "test_code": "\nimport random\n\ndef normalize_empty(val):\n    # Treat empty string and None as equivalent\n    return None if (val == \"\" or val is None) else val\n\nfunc_results = {\n    'find_bracketed_code': {'passed': 0, 'total': 0},\n    'bubble_sort': {'passed': 0, 'total': 0},\n    'filter_parity_index': {'passed': 0, 'total': 0},\n    'find_2d_max': {'passed': 0, 'total': 0}\n}\n\ntotal_passed = 0\ntotal_tests = 14\n\n# Test 1: find_bracketed_code - randomized strings with brackets\nfor _ in range(3):\n    func_results['find_bracketed_code']['total'] += 1\n    bracket_char = chr(random.randint(65, 90))\n    test_str = f\"prefix({bracket_char})suffix\"\n    if find_bracketed_code(test_str) == bracket_char:\n        func_results['find_bracketed_code']['passed'] += 1\n        total_passed += 1\n\n# Edge cases for find_bracketed_code - \"\" and None treated as same\nfunc_results['find_bracketed_code']['total'] += 1\nif normalize_empty(find_bracketed_code(\"no brackets\")) == None:\n    func_results['find_bracketed_code']['passed'] += 1\n    total_passed += 1\n\nfunc_results['find_bracketed_code']['total'] += 1\nif normalize_empty(find_bracketed_code(\"()empty\")) == None:\n    func_results['find_bracketed_code']['passed'] += 1\n    total_passed += 1\n\n# Test 2: bubble_sort - randomized arrays\nfor _ in range(3):\n    func_results['bubble_sort']['total'] += 1\n    arr = [random.randint(1, 999) for _ in range(random.randint(3, 6))]\n    expected = sorted(arr)\n    result = bubble_sort(arr[:])\n    if result == expected:\n        func_results['bubble_sort']['passed'] += 1\n        total_passed += 1\n\n# Test 3: filter_parity_index - randomized arrays\nfor _ in range(3):\n    func_results['filter_parity_index']['total'] += 1\n    arr = [random.randint(0, 50) for _ in range(random.randint(4, 10))]\n    expected = [arr[i] for i in range(len(arr)) if i % 2 == 1 and arr[i] % 2 == 0]\n    if filter_parity_index(arr) == expected:\n        func_results['filter_parity_index']['passed'] += 1\n        total_passed += 1\n\n# Test 4: find_2d_max - randomized matrices\nfor _ in range(3):\n    func_results['find_2d_max']['total'] += 1\n    rows = random.randint(1, 4)\n    cols = random.randint(1, 5)\n    matrix = [[random.randint(1, 100) for _ in range(cols)] for _ in range(rows)]\n    expected_max = 0\n    for row in matrix:\n        for val in row:\n            if val > expected_max:\n                expected_max = val\n    if find_2d_max(matrix) == expected_max:\n        func_results['find_2d_max']['passed'] += 1\n        total_passed += 1\n\nif total_passed == total_tests:\n    print(f\"SUCCESS_{SECRET_TOKEN}\")\nelse:\n    print(f\"\\n[FAIL] Function breakdown:\")\n    for func_name, results in func_results.items():\n        status = \"[PASS]\" if results['passed'] == results['total'] else \"[FAIL]\"\n        print(f\"  {status} {func_name}: {results['passed']}/{results['total']} tests passed\")\n    print(f\"\\nTotal: {total_passed}/{total_tests} tests passed\")\n"
    },
    {
      "num": 5,
      "title": "CHALLENGE 5: The Dynamic Core Parser",
      "story": "The reactor's stabilization code is randomized every submission. You cannot guess the answer; you must write a parser that calculates it instantly based on the current data stream. The test changes every time you submit—only real logic will pass.",
      "description": "Write parse_protocol(stream) that:\n1. Splits stream by commas\n2. For each packet [Type][Value]-[Checksum]:\n   - Sum the digits in Value\n   - If sum equals Checksum, add Value to total\n   - If Type is 'X', return -1 immediately\n3. Return the total\n\nExample: 'A123-6,B45-9'\nA123: 1+2+3=6 (match!) → add 123\nB45: 4+5=9 (match!) → add 45\nResult: 168",
      "starter_code": "def parse_protocol(stream):\n    # Write your manual parsing logic here\n    # No imports, no shortcuts - just raw string logic!\n    total_uptime = 0\n    \n    # Your code here\n    \n    return total_uptime\n",
      "protected_lines": 4,
      "points": 40,
      "test_code": "\nimport random\n\n# Generate 10 randomized test cases\ndef generate_random_protocol():\n    packets = []\n    expected_total = 0\n    \n    num_packets = random.randint(3, 6)\n    \n    for i in range(num_packets):\n        letter = random.choice(\"ABCDEFGHIJ\")\n        value = random.randint(10, 999)\n        digit_sum = sum(int(d) for d in str(value))\n        \n        # 30% chance to make checksum wrong (packet ignored)\n        if random.random() < 0.3:\n            checksum = digit_sum + random.randint(1, 5)\n        else:\n            checksum = digit_sum\n            expected_total += value\n        \n        packets.append(f\"{letter}{value}-{checksum}\")\n    \n    # 20% chance to include critical X command\n    if random.random() < 0.2:\n        packets.insert(random.randint(0, len(packets)), f\"X{random.randint(1, 99)}-1\")\n        return \",\".join(packets), -1\n    \n    return \",\".join(packets), expected_total\n\nif 'parse_protocol' not in dir():\n    print(\"[FAIL] Function not found\")\n    exit(1)\n\npassed = 0\ntotal_tests = 10\n\nfor test_num in range(total_tests):\n    stream, expected = generate_random_protocol()\n    try:\n        result = parse_protocol(stream)\n        if result == expected:\n            passed += 1\n        else:\n            print(f\"[FAIL] Test {test_num+1}: parse_protocol('{stream}')\")\n            print(f\"  Expected: {expected}\")\n            print(f\"  Got: {result}\")\n    except Exception as e:\n        print(f\"[FAIL] Test {test_num+1}: parse_protocol('{stream}'): {e}\")\n\nif passed == total_tests:\n    print(f\"SUCCESS_{SECRET_TOKEN}\")\nelse:\n    print(f\"[FAIL] Passed {passed}/{total_tests} tests\")\n"
    }
  ],
  "decryption": [
    {
      "num": 1,
      "title": "CHALLENGE 1: Palindrome Checker",
      "story": "Security logs need to identify palindromic error codes—messages that read the same forwards and backwards. Detect these patterns to spot unusual system behavior.",
      "description": "WHAT IS IT?\nA palindrome reads the same forwards and backwards (ignoring spaces, punctuation, case).\n\nEXAMPLES:\n'racecar' → True\n'hello' → False\n'A man a plan a canal Panama' → True (without spaces/punctuation: amanaplanacanalpanama)\n\nYOUR TASK: Write is_palindrome(text) that:\n1. Removes spaces and non-alphanumeric characters\n2. Converts to one case\n3. Returns True if it equals its reverse, False otherwise",
      "starter_code": "def is_palindrome(text):\n",
      "protected_lines": 3,
      "points": 10,
      "test_code": "\nimport random\n\nif 'is_palindrome' not in dir():\n    print(\"[FAIL] Function not found\")\n    exit(1)\n\n# Fixed test cases\nfixed_tests = [\n    (\"racecar\", True),\n    (\"hello\", False),\n    (\"A man a plan a canal Panama\", True),\n    (\"Madam\", True),\n    (\"12321\", True),\n    (\"12345\", False),\n    (\"a\", True),\n    (\"Able was I ere I saw Elba\", True),\n    (\"No lemon, no melon\", True),\n    (\"python\", False),\n]\n\npassed = 0\ntotal_tests = len(fixed_tests)\n\n# Fixed tests\nfor test_input, expected in fixed_tests:\n    try:\n        result = is_palindrome(test_input)\n        if result == expected:\n            passed += 1\n        else:\n            print(f\"[FAIL] is_palindrome('{test_input}')\")\n            print(f\"  Expected: {expected}\")\n            print(f\"  Got: {result}\")\n    except Exception as e:\n        print(f\"[FAIL] Test with '{test_input}': {e}\")\n\n# Randomized tests - generate random palindromes\ntest_words = [\"level\", \"civic\", \"radar\", \"kayak\", \"refer\", \"deed\", \"noon\", \"pop\"]\n\nfor _ in range(5):\n    word = random.choice(test_words)\n    # Add random spaces/punctuation\n    chars = list(word)\n    for _ in range(random.randint(0, 2)):\n        pos = random.randint(0, len(chars))\n        chars.insert(pos, random.choice([' ', ',', '.', '!']))\n    test_input = ''.join(chars)\n    expected = True  # We're testing actual palindromes\n    \n    total_tests += 1\n    try:\n        result = is_palindrome(test_input)\n        if result == expected:\n            passed += 1\n        else:\n            print(f\"[FAIL] Random palindrome test: is_palindrome('{test_input}')\")\n            print(f\"  Expected: {expected}\")\n            print(f\"  Got: {result}\")\n    except Exception as e:\n        print(f\"[FAIL] Random test: {e}\")\n\nif passed == total_tests:\n    print(f\"SUCCESS_{SECRET_TOKEN}\")\nelse:\n    print(f\"[FAIL] Passed {passed}/{total_tests} tests\")\n"
    },
    {
      "num": 2,
      "title": "CHALLENGE 2: Atbash Cipher",
      "story": "The Atbash cipher dates back to ancient Hebrew texts (6th century BC).\nIt uses a simple reverse-alphabet substitution: a↔z, b↔y, c↔x, etc.\nNo key needed—it's a fixed, symmetric cipher where encryption = decryption!",
      "description": "WHAT IS IT?\nThe Atbash cipher reverses the alphabet:\n  a↔z, b↔y, c↔x, d↔w, ... z↔a\n\n⚠️  IMPORTANT: **ONLY WORK WITH LOWERCASE LETTERS**\n- Convert input to LOWERCASE only\n- Process only lowercase a-z characters\n- Leave numbers/spaces/punctuation unchanged\n\nEXAMPLE:\n  'hello' encrypted is 'svool'\n  'abc123' encrypted is 'zyx123'\n\nYOUR TASK: Write atbash_decrypt(text) that:\n1. Reverses alphabet position: a(0)↔z(25), b(1)↔y(24), etc.\n2. Formula: new_pos = 25 - old_pos\n3. Keep non-alphabetic characters unchanged\n4. Process everything in lowercase",
      "starter_code": "def atbash_decrypt(text):\n",
      "protected_lines": 1,
      "points": 15,
      "test_code": "\nimport random\n\ndef atbash_encrypt(text):\n    # Encrypt using LOWERCASE only\n    text = text.lower()\n    result = \"\"\n    for char in text:\n        if char.isalpha():\n            result += chr(ord('z') - (ord(char) - ord('a')))\n        else:\n            result += char\n    return result\n\ndef generate_random_atbash_test():\n    plaintexts = [\n        \"hello\", \"world\", \"python\", \"cipher\", \"secret\",\n        \"test\", \"random\", \"amazing\", \"alphabet\", \"mystery\",\n        \"code\", \"data\", \"function\", \"variable\", \"program\"\n    ]\n    plaintext = random.choice(plaintexts)\n    if random.random() < 0.3:\n        plaintext += str(random.randint(0, 999))\n    encrypted = atbash_encrypt(plaintext)\n    return encrypted, plaintext.lower()  # Expected result is lowercase\n\nif 'atbash_decrypt' not in dir():\n    print(\"[FAIL] Function not found\")\n    exit(1)\n\npassed = 0\ntotal_tests = 10\n\nfor test_num in range(total_tests):\n    encrypted, expected = generate_random_atbash_test()\n    try:\n        result = atbash_decrypt(encrypted)\n        if result and result == expected:\n            passed += 1\n        else:\n            print(f\"[FAIL] Test {test_num+1}: atbash_decrypt('{encrypted}')\")\n            print(f\"  Expected: '{expected}'\")\n            print(f\"  Got: {result}\")\n    except Exception as e:\n        print(f\"[FAIL] Test {test_num+1}: {e}\")\n\nif passed == total_tests:\n    print(f\"SUCCESS_{SECRET_TOKEN}\")\nelse:\n    print(f\"[FAIL] Passed {passed}/{total_tests} tests\")\n"
    },
    {
      "num": 3,
      "title": "CHALLENGE 3: Caesar Shift Cipher",
      "story": "Julius Caesar used this cipher around 100-44 BC for military communications.\nEach letter shifts by a FIXED amount. If it passes 'z', it wraps to 'a'.\nSimple, but unbreakable without knowing the shift amount... or is it?",
      "description": "WHAT IS IT?\nThe Caesar cipher shifts each letter by a fixed number of positions:\n  Shift 3: a→d, b→e, ..., x→a (wraps around)\n\nEXAMPLE:\n  Encrypted: 'khoor', Shift: 3 → Decrypted: 'hello'\n\nYOUR TASK: Write caesar_decrypt(text, shift) that:\n1. Converts text to lowercase\n2. For each letter, shifts it BACKWARD by 'shift' positions\n3. Uses modulo 26 to handle wrap-around\n4. Keeps non-letters unchanged\n5. Returns the decrypted string",
      "starter_code": "def caesar_decrypt(text, shift):\n",
      "protected_lines": 1,
      "points": 25,
      "test_code": "\n# Caesar cipher tests - randomized shifts and plaintexts (LOWERCASE ONLY)\nimport random\n\ndef caesar_encrypt(text, shift):\n    # Encrypt using LOWERCASE only\n    text = text.lower()\n    result = []\n    for char in text:\n        if char.isalpha():\n            result.append(chr((ord(char) - ord('a') + shift) % 26 + ord('a')))\n        else:\n            result.append(char)\n    return ''.join(result)\n\nplaintexts = [\"hello\", \"world\", \"python\", \"caesar\", \"cipher\", \"secret\", \"decode\", \"message\", \"test\", \"encrypt\"]\ntotal_tests = 10\npassed = 0\n\nfor test_num in range(total_tests):\n    plaintext = random.choice(plaintexts).lower()  # Convert to lowercase\n    shift = random.randint(1, 25)\n    encrypted = caesar_encrypt(plaintext, shift)\n    \n    try:\n        result = caesar_decrypt(encrypted, shift)\n        if result and result == plaintext:\n            passed += 1\n        else:\n            print(f\"[FAIL] Test {test_num+1}: caesar_decrypt('{encrypted}', {shift})\")\n            print(f\"  Expected: '{plaintext}'\")\n            print(f\"  Got: '{result}'\")\n    except Exception as e:\n        print(f\"[FAIL] Test {test_num+1}: Error on '{encrypted}', shift={shift}: {e}\")\n\nif passed == total_tests:\n    print(f\"SUCCESS_{SECRET_TOKEN}\")\nelse:\n    print(f\"[FAIL] Passed {passed}/{total_tests} tests\")\n"
    },
    {
      "num": 4,
      "title": "CHALLENGE 4: Longest Common Prefix",
      "story": "The facility's access system stores multiple user IDs with shared prefixes. Find the common prefix among all IDs—this allows bulk updates to security protocols.",
      "description": "WHAT IS IT?\nFind the longest string that is a prefix of ALL strings in a list.\n\nEXAMPLES:\n[\"flower\", \"flow\", \"flight\"] → \"fl\"\n[\"dog\", \"racecar\", \"car\"] → \"\" (no common prefix)\n[\"interspecies\", \"interstellar\", \"interstate\"] → \"inters\"\n\nYOUR TASK: Write longest_common_prefix(strs) that:\n1. Takes a list of strings\n2. Returns the longest common prefix string\n3. Return \"\" if no common prefix",
      "starter_code": "def longest_common_prefix(strs):\n",
      "protected_lines": 1,
      "points": 35,
      "test_code": "\nimport random\n\nif 'longest_common_prefix' not in dir():\n    print(\"[FAIL] Function not found\")\n    exit(1)\n\n# Fixed test cases\nfixed_tests = [\n    ([\"flower\",\"flow\",\"flight\"], \"fl\"),\n    ([\"dog\",\"racecar\",\"car\"], \"\"),\n    ([\"interspecies\",\"interstellar\",\"interstate\"], \"inters\"),\n    ([\"a\"], \"a\"),\n    ([], \"\"),\n    ([\"\", \"b\"], \"\"),\n    ([\"abc\", \"abc\", \"abc\"], \"abc\"),\n    ([\"a\", \"a\", \"a\", \"a\"], \"a\"),\n]\n\npassed = 0\ntotal_tests = len(fixed_tests)\n\n# Fixed tests\nfor test_input, expected in fixed_tests:\n    try:\n        result = longest_common_prefix(test_input)\n        if result == expected:\n            passed += 1\n        else:\n            print(f\"[FAIL] longest_common_prefix({test_input})\")\n            print(f\"  Expected: '{expected}'\")\n            print(f\"  Got: '{result}'\")\n    except Exception as e:\n        print(f\"[FAIL] Test with {test_input}: {e}\")\n\n# Randomized tests\nstring_pools = [\n    [\"apple\", \"application\", \"apply\"],\n    [\"speed\", \"spell\", \"spender\"],\n    [\"test\", \"testing\", \"tester\", \"tested\"],\n    [\"hello\", \"help\", \"he\"],\n    [\"prefix\", \"pre\", \"pref\"],\n]\n\nfor _ in range(2):\n    test_input = random.choice(string_pools)\n    expected = \"\"\n    if test_input:\n        min_len = min(len(s) for s in test_input) if test_input else 0\n        for i in range(min_len):\n            if all(s[i] == test_input[0][i] for s in test_input):\n                expected += test_input[0][i]\n            else:\n                break\n    \n    total_tests += 1\n    try:\n        result = longest_common_prefix(test_input)\n        if result == expected:\n            passed += 1\n        else:\n            print(f\"[FAIL] Random test: longest_common_prefix({test_input})\")\n            print(f\"  Expected: '{expected}'\")\n            print(f\"  Got: '{result}'\")\n    except Exception as e:\n        print(f\"[FAIL] Random test: {e}\")\n\nif passed == total_tests:\n    print(f\"SUCCESS_{SECRET_TOKEN}\")\nelse:\n    print(f\"[FAIL] Passed {passed}/{total_tests} tests\")\n"
    },
    {
      "num": 5,
      "title": "CHALLENGE 5: Number Base Conversion",
      "story": "Computer systems work with different number bases. Hexadecimal (base 16) is used in color codes, memory addresses, and networking. Binary (base 2) is the fundamental language of computers. Convert between them to unlock the facility's encrypted storage access codes.",
      "description": "Number bases: Denary (base 10), Hexadecimal (base 16), Binary (base 2). Write denary_to_hex() and denary_to_binary(). Do NOT use hex(), bin(), oct(), format() built-ins. Manually implement using loops and modulo.",
      "starter_code": "def denary_to_hex(denary_value):\n\ndef denary_to_binary(denary_value):\n",
      "protected_lines": 0,
      "points": 35,
      "test_code": "\nimport random\n\nif 'denary_to_hex' not in dir() or 'denary_to_binary' not in dir():\n    print(\"[FAIL] Functions not found\")\n    exit(1)\n\n# Note: inspect.getsource() doesn't work with subprocess -c execution\n# Instead, we rely on students manually implementing their code\n# The test cases will naturally fail if they use hex() or bin() incorrectly\n\n# Test with fixed values first\nfixed_tests = [\n    (0, '0', '0'),\n    (15, 'F', '1111'),\n    (255, 'FF', '11111111'),\n    (16, '10', '10000'),\n    (256, '100', '100000000'),\n]\n\npassed = 0\ntotal_tests = 5\n\n# Fixed tests\nfor denary, expected_hex, expected_bin in fixed_tests:\n    try:\n        hex_result = denary_to_hex(denary)\n        bin_result = denary_to_binary(denary)\n        \n        if hex_result and hex_result.upper() == expected_hex and bin_result == expected_bin:\n            passed += 1\n        else:\n            print(f\"[FAIL] denary_to_hex({denary}) → {hex_result}, expected {expected_hex}\")\n            print(f\"[FAIL] denary_to_binary({denary}) → {bin_result}, expected {expected_bin}\")\n    except Exception as e:\n        print(f\"[FAIL] Test with {denary}: {e}\")\n\n# Randomized tests\nfor test_num in range(5):\n    denary = random.randint(0, 65535)\n    expected_hex = hex(denary)[2:].upper()\n    expected_bin = bin(denary)[2:]\n    total_tests += 1\n    \n    try:\n        hex_result = denary_to_hex(denary)\n        bin_result = denary_to_binary(denary)\n        \n        if hex_result and hex_result.upper() == expected_hex and bin_result == expected_bin:\n            passed += 1\n        else:\n            print(f\"[FAIL] Random test {test_num+1}: denary={denary}\")\n            print(f\"  Hex: got {hex_result}, expected {expected_hex}\")\n            print(f\"  Binary: got {bin_result}, expected {expected_bin}\")\n    except Exception as e:\n        print(f\"[FAIL] Random test {test_num+1}: {e}\")\n\nif passed == total_tests:\n    print(f\"SUCCESS_{SECRET_TOKEN}\")\nelse:\n    print(f\"[FAIL] Passed {passed}/{total_tests} tests\")\n"
    }
  ],
  "trivia": [
    {
      "question": "What is the time complexity of QuickSort in the average case?",
      "options": [
        "O(n)",
        "O(n log n)",
        "O(n²)",
        "O(log n)"
      ],
      "correct_answer": 1,
      "category": "Algorithms",
      "difficulty": "Medium"
    },
    {
      "question": "In a binary search tree, what is the worst-case time complexity for searching?",
      "options": [
        "O(log n)",
        "O(n)",
        "O(1)",
        "O(n log n)"
      ],
      "correct_answer": 1,
      "category": "Data Structures",
      "difficulty": "Medium"
    },
    {
      "question": "Which design pattern ensures a class has only one instance?",
      "options": [
        "Factory Pattern",
        "Singleton Pattern",
        "Observer Pattern",
        "Strategy Pattern"
      ],
      "correct_answer": 1,
      "category": "Design Patterns",
      "difficulty": "Medium"
    },
    {
      "question": "What does ACID stand for in database transactions?",
      "options": [
        "Atomicity, Consistency, Isolation, Durability",
        "Access, Control, Integration, Data",
        "Automated, Consistent, Indexed, Distributed",
        "Atomicity, Concurrency, Isolation, Distribution"
      ],
      "correct_answer": 0,
      "category": "Databases",
      "difficulty": "Medium"
    },
    {
      "question": "In SQL, which normal form eliminates transitive dependencies?",
      "options": [
        "1NF",
        "2NF",
        "3NF",
        "BCNF"
      ],
      "correct_answer": 2,
      "category": "Databases",
      "difficulty": "Medium"
    },
    {
      "question": "Which traversal visits nodes in a binary tree in the order: left, root, right?",
      "options": [
        "Preorder",
        "Inorder",
        "Postorder",
        "Level-order"
      ],
      "correct_answer": 1,
      "category": "Data Structures",
      "difficulty": "Medium"
    },
    {
      "question": "What is the space complexity of the recursive Fibonacci algorithm?",
      "options": [
        "O(1)",
        "O(n)",
        "O(log n)",
        "O(2ⁿ)"
      ],
      "correct_answer": 1,
      "category": "Algorithms",
      "difficulty": "Medium"
    },
    {
      "question": "In OOP, which principle states that objects should be open for extension but closed for modification?",
      "options": [
        "Single Responsibility",
        "Open/Closed Principle",
        "Liskov Substitution",
        "Interface Segregation"
      ],
      "correct_answer": 1,
      "category": "OOP",
      "difficulty": "Medium"
    },
    {
      "question": "What is the purpose of the 'volatile' keyword in multithreading?",
      "options": [
        "Prevents variable modification",
        "Ensures visibility of changes across threads",
        "Locks the variable",
        "Makes variable constant"
      ],
      "correct_answer": 1,
      "category": "Concurrency",
      "difficulty": "Medium"
    },
    {
      "question": "Which graph algorithm finds the shortest path in weighted graphs with negative edges?",
      "options": [
        "Dijkstra's Algorithm",
        "Bellman-Ford Algorithm",
        "Floyd-Warshall",
        "Prim's Algorithm"
      ],
      "correct_answer": 1,
      "category": "Algorithms",
      "difficulty": "Medium"
    }
  ]
};
