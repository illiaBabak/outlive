<?php

declare(strict_types=1);

it('test', function () {
    $this->getJson('/api/test')
        ->assertOk();
});
