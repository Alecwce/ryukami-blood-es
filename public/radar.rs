fn extra_definitions(copies: u64) -> u64 {
    copies.saturating_sub(1)
}

#[test]
fn counts() {
    for (copies, expected) in [(0, 0), (1, 0), (2, 1), (3, 2), (5, 4)] {
        assert_eq!(extra_definitions(copies), expected);
    }
}
